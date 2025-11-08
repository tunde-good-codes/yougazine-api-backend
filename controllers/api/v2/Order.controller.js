const config = require('./../../../config');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');
const AWS = require('aws-sdk');

const stripe = require('stripe')(config.stripe.secret_key);

const { HttpCodes } = require('./../../../helpers/response');

const OrderV2Model = require('./../../../collections/OrderV2Model');
const CartV2Model = require('./../../../collections/CartV2Model');
const OrderItemModel = require('./../../../collections/OrderItemsModel');
const ShippingAddressModel = require('./../../../collections/ShippingAddressModelV2');

const {
  calculateMagazineWeight,

  getXmlRequestQuickEstimate,
  generatePDFfromHTML,
  PageInfo
} = require('../../../utils');

const mail = require('./../../../helpers/mail');
const receiptPayment = require('./../../../emailtemplate/receiptPayment');
const failedPayment = require('./../../../emailtemplate/failedPayment');

const s3 = new AWS.S3({
  accessKeyId: config.aws.access_key,
  secretAccessKey: config.aws.secret_key,
  region: config.aws.region
});

const CreateOrder = async (req, res) => {
  const userId = req.user.id;
  const username = process.env.CANADA_POST_USERNAME;
  const password = process.env.CANADA_POST_PASSWORD;
  const mailedBy = process.env.CANADA_POST_MAILEDBY;
  const originPostalCode = process.env.CANADA_POST_ORIGIN_POSTALCODE;

  try {
    const { id } = req.body;

    if (!id) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Shipping Address id is required' });
    }

    const shippingAddress = await ShippingAddressModel.findOne({
      _id: id,
      user: userId
    });

    if (!shippingAddress) {
      return res.status(HttpCodes.NOT_FOUND).json({
        message: 'Shipping Address not found'
      });
    }

    const serviceUrl = 'https://ct.soa-gw.canadapost.ca/rs/ship/price';

    const carts = await CartV2Model.find({ user: userId })
      .populate({
        path: 'templateCover', // First populate the templateCover field
        populate: [{ path: 'pages' }, { path: 'size' }, { path: 'quantities' }]
      })
      .populate('template');

    if (carts.length === 0) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Cart is empty' });
    }

    const price = carts.reduce(
      (acc, cover) => acc + cover.templateCover.price,
      0
    );

    let totalWeight = 0;

    for (let i = 0; i < carts.length; i++) {
      const { pages, quantities, size } = carts[i].templateCover;
      const { totalWeightKg } = calculateMagazineWeight(
        quantities.value,
        pages.value,
        size.name
      );
      totalWeight += parseInt(totalWeightKg);
    }
    const countryCode = shippingAddress.country == 'Canada' ? 'CAN' : 'USA';

    if (countryCode === 'USA' && totalWeight >= 30) {
      return res
        .status(HttpCodes.BAD_REQUEST)
        .json({ message: 'Weight exceeds limit shipping to USA' });
    }

    const xmlRequest = getXmlRequestQuickEstimate(
      countryCode,
      shippingAddress.zipPostalCode,
      totalWeight,
      mailedBy,
      originPostalCode
    );
    const response = await axios({
      method: 'post',
      url: serviceUrl,
      headers: {
        'Content-Type': 'application/vnd.cpc.ship.rate-v4+xml',
        Accept: 'application/vnd.cpc.ship.rate-v4+xml'
      },
      data: xmlRequest,
      auth: {
        username: username,
        password: password
      },
      httpsAgent: new (require('https').Agent)({
        ca: fs.readFileSync(path.resolve(__dirname, '../../.././cacert.pem'))
      })
    });
    const responseXML = response.data;
    xml2js.parseString(
      responseXML,
      { explicitArray: false },
      async (err, result) => {
        if (err) {
          console.error('Failed loading XML:', err);
          console.error(responseXML);
          return res
            .status(HttpCodes.INTERNAL_SERVER_ERROR)
            .json({ message: 'An error occurred' });
        } else {
          const priceQuotes = result['price-quotes']?.['price-quote'];
          const resultResponse = [];
          if (priceQuotes) {
            priceQuotes.forEach(quote => {
              const serviceName = quote['service-name'];
              const price = quote['price-details'].due;
              resultResponse.push({ serviceName, price });
            });
          }

          const messages = result['mailing-scenario']?.['messages']?.message;
          if (messages) {
            messages.forEach(message => {
              console.log('Error Code:', message.code);
              console.log('Error Msg:', message.description);
              const errorCode = message.code;
              const description = message.description;
              resultResponse.push({ errorCode, description });
            });
          }

          const regularParcel = resultResponse.find(
            service => service.serviceName === 'Regular Parcel'
          );

          const ExpeditedParcelUSA = resultResponse.find(
            service => service.serviceName === 'Expedited Parcel USA'
          );
          const orderItems = await Promise.all(
            carts.map(async cart => {
              const orderItem = await OrderItemModel.create({
                user: userId,
                category_id: cart.template.category_id,
                name: cart.template.name,
                slug: cart.template.slug,
                cover_image: cart.template.cover_image,
                short_description: cart.template.short_description,
                details: cart.template.details,
                production_time: cart.template.production_time,
                featured: cart.template.featured,
                pdf_file: cart.template.pdf_file,
                pages: cart.templateCover.pages,
                quantities: cart.templateCover.quantities,
                size: cart.templateCover.size,
                price: cart.templateCover.price,
                orderType: cart.templateCover.orderType,
                binding: cart.templateCover.binding,

                templateCoverName: cart.templateCover.name
              });
              return orderItem;
            })
          );

          if (regularParcel) {
            const lineItems = carts.map(cart => ({
              price_data: {
                currency: 'cad',
                product_data: {
                  name: cart.template.name,
                  images: [
                    `${config.aws.base_image_url}/${cart.template.cover_image}`
                  ]
                },
                unit_amount: Math.round(cart.templateCover.price * 100)
              },
              quantity: 1
            }));

            const shippingFee = {
              price_data: {
                currency: 'cad',
                product_data: {
                  name: 'Shipping Fee'
                },
                unit_amount: Math.round(parseInt(regularParcel.price) * 100)
              },
              quantity: 1
            };

            lineItems.push(shippingFee);

            const order = await OrderV2Model.create({
              user: userId,
              price,
              shippingPrice: parseInt(regularParcel.price),
              totalAmount: parseInt(price) + parseInt(regularParcel.price),
              orderItems: orderItems.map(item => item._id)
            });

            const session = await stripe.checkout.sessions.create({
              payment_method_types: ['card'],
              line_items: lineItems,
              mode: 'payment', // For one-time payments
              success_url: `https://api.yougazine.com/v2/order/${order._id}`, // URL after successful payment
              cancel_url: `https://api.yougazine.com/v2/order/${order._id}` // URL after canceled payment
            });

            await OrderV2Model.findOneAndUpdate(
              { _id: order._id },
              { sessionId: session.id },
              { new: true }
            );

            return res
              .status(HttpCodes.CREATED)
              .json({ order, sessionId: session.id });
          } else {
            const lineItems = carts.map(cart => ({
              price_data: {
                currency: 'cad',
                product_data: {
                  name: cart.template.name,
                  images: [
                    `${config.aws.base_image_url}/${cart.template.cover_image}`
                  ]
                },
                unit_amount: Math.round(cart.templateCover.price * 100)
              },
              quantity: 1
            }));

            const shippingFee = {
              price_data: {
                currency: 'cad',
                product_data: {
                  name: 'Shipping Fee'
                },
                unit_amount: Math.round(
                  parseInt(ExpeditedParcelUSA.price) * 100
                )
              },
              quantity: 1
            };

            lineItems.push(shippingFee);

            const order = await (
              await OrderV2Model.create({
                user: userId,
                price,
                shippingPrice: ExpeditedParcelUSA.price,
                totalAmount:
                  parseInt(price) + parseInt(ExpeditedParcelUSA.price),
                orderItems: orderItems.map(item => item._id)
              })
            )
              .populate('orderItems')
              .execPopulate();

            const session = await stripe.checkout.sessions.create({
              payment_method_types: ['card'],
              line_items: lineItems,
              mode: 'payment', // For one-time payments
              success_url: `https://api.yougazine.com/v2/order/${order._id}`, // URL after successful payment
              cancel_url: `https://api.yougazine.com/v2/order/${order._id}` // URL after canceled payment
            });

            await OrderV2Model.findOneAndUpdate(
              { _id: order._id },
              { sessionId: session.id },
              { new: true }
            );

            return res
              .status(HttpCodes.CREATED)
              .json({ order, sessionId: session.id });
          }
        }
      }
    );
  } catch (error) {
    console.log('ERROR CREATING ORDER', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const UpdatePayment = async (req, res) => {
  const { orderId } = req.params;
  try {
    const order = await OrderV2Model.findOne({ _id: orderId })
      .populate([{ path: 'user', select: '-password' }])
      .execPopulate();
    const session = await stripe.checkout.sessions.retrieve(order.sessionId);

    if (session.payment_status === 'paid') {
      await CartV2Model.deleteMany({ user: order.user._id });
      const receiptHTML = receiptPayment(
        order.user.first_name,
        order.totalAmount
      );
      const pdfBuffer = await generatePDFfromHTML(receiptHTML);

      const pdfUploadParams = {
        Bucket: 'yougazine-prod',
        Key: `receipts/${orderId}.pdf`,
        Body: pdfBuffer,
        ContentType: 'application/pdf'
      };

      await s3.upload(pdfUploadParams).promise();

      await OrderV2Model.findOneAndUpdate(
        { _id: orderId },
        { status: 'paid', receipt: `receipts/${orderId}.pdf` },
        { new: true }
      );

      const mailOptions = {
        to: order.user.email,
        subject: 'Your Payment Receipt',
        text: 'Thank you for your purchase. Please find your receipt attached.',
        attachments: [
          {
            filename: 'receipt.pdf',
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ]
      };

      mail.send(mailOptions, (err, result) => {
        if (err) {
          console.log('ERROR OCCURRED SENDING EMAIL', err);
          return res.status(HttpCodes.INTERNAL_SERVER_ERROR).json({
            message: 'An error occurred'
          });
        }

        return res.status(HttpCodes.OK).json({ message: 'Payment successful' });
      });
    } else {
      await OrderV2Model.findOneAndUpdate(
        { _id: orderId },
        { status: 'failed' },
        { new: true }
      );
      const failedPaymentHTML = failedPayment(
        order.user.first_name,
        order.totalAmount
      );

      const mailOptions = {
        to: order.user.email,
        subject: 'FAILED PAYMENT',
        text: 'Your payment was not successful. Please try again',
        html: failedPaymentHTML
      };
      mail.send(mailOptions, (err, result) => {
        if (err) {
          console.log('ERROR OCCURRED SENDING EMAIL', err);
          return res.status(HttpCodes.INTERNAL_SERVER_ERROR).json({
            message: 'An error occurred'
          });
        }
        return res
          .status(HttpCodes.BAD_REQUEST)
          .json({ message: 'Payment failed' });
      });
    }
  } catch (error) {
    console.log('ERROR UPDATING PAYMENT', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const GetAllOrders = async (req, res) => {
  try {
    let { page, limit, filter } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 20;
    filter = filter || 'all';
    let option = {};

    switch (filter) {
      case 'paid':
        option = {
          status: 'paid'
        };
        break;
      case 'failed':
        option = {
          status: 'failed'
        };
        break;
      case 'shipping':
        option = {
          status: 'shipping'
        };
        break;
      case 'in-progress':
        option = {
          status: 'in-progress'
        };
        break;
      case 'completed':
        option = {
          status: 'completed'
        };
        break;
      default:
        option = {};
        break;
    }

    const skip = (page - 1) * limit;
    const orders = await OrderV2Model.find(option)
      .populate([{ path: 'user', select: '-password' }])
      .skip(skip)
      .limit(limit);

    const totalOrders = await OrderV2Model.countDocuments(option);

    const pageInfo = PageInfo(totalOrders, limit, page);

    return res.status(HttpCodes.OK).json({ orders, pageInfo });
  } catch (error) {
    console.log('ERROR GETTING ALL ORDERS', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const UpdateOrderStatus = async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;
  try {
    switch (status) {
      case 'shipping':
      case 'in-progress':
      case 'completed':
        break;
      default:
        return res
          .status(HttpCodes.BAD_REQUEST)
          .json({ message: 'Invalid status' });
    }
    const order = await OrderV2Model.findOne({ _id: orderId });
    if (!order) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Order not found' });
    }
    await OrderV2Model.findOneAndUpdate(
      { _id: orderId },
      { status },
      { new: true }
    );
    return res.status(HttpCodes.OK).json({ message: 'Order status updated' });
  } catch (error) {
    console.log('ERROR UPDATING ORDER STATUS', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const DeleteOrder = async (req, res) => {
  const { orderId } = req.params;
  try {
    await OrderV2Model.findByIdAndDelete(orderId);
    return res.status(HttpCodes.OK).json({ message: 'Order deleted' });
  } catch (error) {
    console.log('ERROR DELETING ORDER', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

const GetOrderById = async (req, res) => {
  const { orderId } = req.params;
  try {
    const order = await OrderV2Model.findOne({ _id: orderId })
      .populate([{ path: 'user', select: '-password' }])
      .populate('orderItems');
    if (!order) {
      return res
        .status(HttpCodes.NOT_FOUND)
        .json({ message: 'Order not found' });
    }
    return res.status(HttpCodes.OK).json({ order });
  } catch (error) {
    console.log('ERROR GETTING ORDER BY ID', error);
    return res
      .status(HttpCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'An error occurred' });
  }
};

module.exports = {
  CreateOrder,
  UpdatePayment,
  GetAllOrders,
  UpdateOrderStatus,
  DeleteOrder,
  GetOrderById
};
