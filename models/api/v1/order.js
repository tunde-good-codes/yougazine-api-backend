'use strict';
const OrderCollection = require('../../../collections/order');
const OrderItemCollection = require('../../../collections/order_items');
const CartCollection = require('../../../collections/cart');
const PromoCodeCollection = require('../../../collections/promo_codes');
const ProjectCollection = require('../../../collections/project');
const TemplatePriceCollection = require('../../../collections/template_price');
const UserCollection = require('../../../collections/user');
const TemplateFolderCollection = require('../../../collections/template_folder');
const ProjectFolderCollection = require('../../../collections/project_folder');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');
const async = require('async');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const xml2js = require('xml2js');
const mail = require('./../../../helpers/mail');
const {
  getLocationFromPostalCode,
  getUSAXmlRequestCreateShipment,
  getXmlRequestCreateShipment,
  getXmlRequestQuickEstimate,
  calculateMagazineWeight
} = require('../../../utils');

const username = process.env.CANADA_POST_USERNAME;
const password = process.env.CANADA_POST_PASSWORD;
const mailedBy = process.env.CANADA_POST_MAILEDBY;

class OrderModel {
  constructor() {
    this.upload = new UploadModel();
  }

  createOrder(user_id, data, callback) {
    const order = [
      function getPromoCode(cb) {
        if (data.promo_code.length > 0) {
          PromoCodeCollection.findOne(
            { promo_code: data.promo_code },
            (err, promo) => {
              if (err) {
                return callback(err);
              }
              if (promo) {
                cb(null, { promodata: promo });
              } else {
                return callback({
                  message: 'Promo Code not found.',
                  field: 'promo_code'
                });
              }
            }
          );
        } else {
          cb(null, { promodata: false });
        }
      },
      function getCart(payload, cb) {
        CartCollection.find({ user_id: user_id }, (err, cartResult) => {
          if (err) {
            return callback(err);
          }
          let total_amount = 0;
          if (cartResult) {
            //for (let i = 0; i < cartResult.length; i++) {
            //   total_amount = total_amount+cartResult[i].price*cartResult[i].quantity;
            //total_amount = total_amount+cartResult[i].price;
            //    TemplatePriceCollection.findOne({_id: cartResult[i].price_id}, (err, tempPrice) => {
            //             if (err) {
            //                 return callback(err);
            //             }
            //             total_amount = total_amount+tempPrice.price;
            //         });
            const totalAmount = async () => {
              for (let i = 0; i < cartResult.length; i++) {
                await TemplatePriceCollection.findOne(
                  { _id: cartResult[i].price_id },
                  (err, tempPrice) => {
                    if (err) {
                      console.log(err);
                    }
                    total_amount = total_amount + tempPrice.price;
                  }
                );
              }
            };
            totalAmount().then(() => {
              cb(null, {
                promodata: payload.promodata,
                cart: cartResult,
                total_amount: total_amount
              });
            });
            // cb(null, {
            //     promodata: payload.promodata,
            //     cart: cartResult,
            //     total_amount: total_amount
            // });
          }
        });
      },

      function getCartNew(payload, cb) {
        CartCollection.aggregate(
          [
            {
              $match: {
                $and: [{ user_id: mongoose.Types.ObjectId(user_id) }]
              }
            },
            {
              $lookup: {
                from: 'template_prices',
                as: 'price_details',
                let: { price_id: '$price_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$price_id'] } } },
                  {
                    $project: {
                      _id: 1,
                      type: 1,
                      pages: 1,
                      quantity: 1,
                      quality: 1,
                      binding: 1,
                      size: 1,
                      weight: 1,
                      price: 1
                    }
                  },
                  {
                    $lookup: {
                      from: 'pages',
                      as: 'pages',
                      let: { page_id: '$pages' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } },
                        { $project: { value: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      pages: { $arrayElemAt: ['$pages.value', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'quantities',
                      as: 'quantity',
                      let: { quantity_id: '$quantity' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } }
                        },
                        { $project: { value: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      quantity: { $arrayElemAt: ['$quantity.value', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'qualities',
                      as: 'quality',
                      let: { quality_id: '$quality' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$quality_id'] } }
                        },
                        { $project: { name: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      quality: { $arrayElemAt: ['$quality.name', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'bindings',
                      as: 'binding',
                      let: { binding_id: '$binding' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$binding_id'] } }
                        },
                        { $project: { name: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      binding: { $arrayElemAt: ['$binding.name', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'types',
                      as: 'type',
                      let: { type_id: '$type' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } },
                        { $project: { name: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      type: { $arrayElemAt: ['$type.name', 0] }
                    }
                  }
                ]
              }
            },
            { $unwind: '$price_details' },

            {
              $lookup: {
                from: 'templates',
                as: 'template',
                let: { template_id: '$template_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$template_id'] } } },
                  { $project: { category_id: 1 } }
                ]
              }
            },
            {
              $set: {
                category_id: { $arrayElemAt: ['$template.category_id', 0] }
              }
            },

            {
              $project: {
                _id: 1,
                user_id: 1,
                template_id: 1,
                quantity: 1,
                quality: 1,
                pages: 1,
                type: 1,
                binding: 1,
                price: 1,
                totla_price: 1,
                price_details: 1,
                express_delivery: 1,
                remove_logo: 1,
                created_at: 1,
                updated_at: 1,
                category_id: 1
              }
            }
          ],
          function (err, result) {
            if (err) {
              callback(err);
            }

            if (result) {
              // result.__v = undefined;
              cb(null, {
                cartNew: result,
                promodata: payload.promodata,
                cart: payload.cart,
                total_amount: payload.total_amount
              });
            }
          }
        );
      },

      function totalPrice(payload, cb) {
        let total_amount = 0;
        let category_match = 0;
        for (let i = 0; i < payload.cartNew.length; i++) {
          if (payload.cartNew[i].express_delivery) {
            payload.cartNew[i].price_details.price =
              payload.cartNew[i].price_details.price * 2;
          }

          if (payload.cartNew[i].remove_logo) {
            payload.cartNew[i].price_details.price =
              payload.cartNew[i].price_details.price +
              (payload.cartNew[i].price_details.quantity / 50) * 25;
          }
          total_amount = total_amount + payload.cartNew[i].price_details.price;

          if (
            payload.promodata.category_id ==
            payload.cartNew[i].category_id.toString()
          ) {
            category_match = 1;
          } else {
            category_match = 0;
          }
        }
        cb(null, {
          cartNew: payload.cartNew,
          promodata: payload.promodata,
          cart: payload.cart,
          total_amount: total_amount,
          category_match: category_match
        });
      },

      function order(payload, cb) {
        let promo_code_discount = 0;
        let final_amount = payload.total_amount;
        //let final_amount = 600;
        let promo = payload.promodata;
        if (promo) {
          if (promo.category_id == null || payload.category_match == 1) {
            if (promo.type == 'discount') {
              promo_code_discount = promo.discount_amount;
            } else {
              promo_code_discount = (final_amount * promo.percentage) / 100;
              if (promo_code_discount > promo.maximum_discount_amount) {
                promo_code_discount = promo.maximum_discount_amount;
              }
            }
            if (final_amount < promo.minimum_cart_amount) {
              return callback({
                message:
                  'Minimum cart value should be ' + promo.minimum_cart_amount
              });
            }
          }
          // final_amount = final_amount-promo_code_discount+data.shipping_amount;
        }
        final_amount =
          final_amount - promo_code_discount + data.shipping_amount;

        let newOrderData = new OrderCollection({
          user_id: user_id,
          //'tracking_id': data.tracking_id,
          total_amount: payload.total_amount,
          promo_code: data.promo_code,
          promo_code_discount: promo_code_discount,
          shipping_method: data.shipping_method,
          shipping_amount: data.shipping_amount,
          shipping_address: data.shipping_address,
          final_amount: final_amount,
          payment_method: data.payment_method,
          // 'project_name': data.project_name,
          // 'event_date': data.event_date,
          status: 'pending',
          created_at: moment().format('YYYY-MM-DD HH:mm:ss')
        });

        newOrderData.save((err, orderdata) => {
          if (err) {
            return callback(err);
          }

          let cartResult = payload.cart;
          //let orderItems = [];
          for (let i = 0; i < cartResult.length; i++) {
            TemplatePriceCollection.aggregate(
              [
                {
                  $match: {
                    $and: [
                      { _id: mongoose.Types.ObjectId(cartResult[i].price_id) }
                    ]
                  }
                },
                {
                  $lookup: {
                    from: 'pages',
                    as: 'pages',
                    let: { pages: '$pages' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$pages'] } } }
                    ]
                  }
                },
                {
                  $set: {
                    pages: { $arrayElemAt: ['$pages.value', 0] }
                  }
                },
                {
                  $lookup: {
                    from: 'quantities',
                    as: 'quantity',
                    let: { quantity_id: '$quantity' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } } },
                      { $project: { value: 1 } }
                    ]
                  }
                },
                {
                  $set: {
                    quantity: { $arrayElemAt: ['$quantity.value', 0] }
                  }
                },
                {
                  $lookup: {
                    from: 'qualities',
                    as: 'quality',
                    let: { quality_id: '$quality' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$quality_id'] } } },
                      { $project: { name: 1 } }
                    ]
                  }
                },
                {
                  $set: {
                    quality: { $arrayElemAt: ['$quality.name', 0] }
                  }
                },
                {
                  $lookup: {
                    from: 'bindings',
                    as: 'binding',
                    let: { binding_id: '$binding' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$binding_id'] } } },
                      { $project: { name: 1 } }
                    ]
                  }
                },
                {
                  $set: {
                    binding: { $arrayElemAt: ['$binding.name', 0] }
                  }
                },
                {
                  $lookup: {
                    from: 'types',
                    as: 'type',
                    let: { type_id: '$type' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } },
                      { $project: { name: 1 } }
                    ]
                  }
                },
                {
                  $set: {
                    type: { $arrayElemAt: ['$type.name', 0] }
                  }
                },
                {
                  $lookup: {
                    from: 'sizes',
                    as: 'size',
                    let: { size_id: '$size' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$size_id'] } } },
                      { $project: { name: 1 } }
                    ]
                  }
                },
                {
                  $set: {
                    size: { $arrayElemAt: ['$size.name', 0] }
                  }
                },

                {
                  $project: {
                    _id: 1,
                    template_id: 1,
                    quantity: 1,
                    quality: 1,
                    pages: 1,
                    type: 1,
                    binding: 1,
                    price: 1,
                    created_at: 1,
                    updated_at: 1
                  }
                }
              ],
              function (err, result) {
                if (err) {
                  callback(err);
                }

                if (result) {
                  let orderItems = OrderItemCollection({
                    order_id: newOrderData._id,
                    template_id: cartResult[i].template_id,
                    quantity: result[0].quantity,
                    quality: result[0].quality,
                    pages: result[0].pages,
                    type: result[0].type,
                    binding: result[0].binding,
                    size: result[0].size,
                    // 'price': result[0].price,
                    price: payload.cartNew[i].price_details.price,
                    weight: payload.cartNew[i].price_details.weight,
                    express_delivery: cartResult[i].express_delivery,
                    remove_logo: cartResult[i].remove_logo,
                    shipping_method: cartResult[i].shipping_method,
                    shipping_amount: cartResult[i].shipping_amount,
                    shipping_address: cartResult[i].shipping_address,
                    created_at: moment().format('YYYY-MM-DD HH:mm:ss')
                  });
                  orderItems.save((err, orderItemData) => {
                    if (err) {
                      return callback(err);
                    }
                    //      if(cartResult[i].project_id.length > 0) {
                    //      let projectUpdate = {
                    //         'orderitem_id': orderItems._id,
                    //         'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    //     };
                    //     ProjectCollection.findByIdAndUpdate({ "_id": cartResult[i].project_id },projectUpdate, (err, projectResult) => {
                    //         if (err) {
                    //             callback(err);
                    //         }
                    //     });
                    // } else {
                    //     let newProjectData = new ProjectCollection({
                    //         'template_id': cartResult[i].template_id,
                    //         // 'name': cartResult[i].template_id,
                    //         'name': data.project_name,
                    //         'event_date': data.event_date,
                    //         'user_id': user_id,
                    //         'orderitem_id': orderItems._id,
                    //         'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    //     });
                    //     newProjectData.save((err, resultProject) => {
                    //         if (err) {
                    //            return callback(err);
                    //         }
                    //         TemplateFolderCollection.find({template_id: cartResult[i].template_id}, (err, templateFolders) => {
                    //             if(err) {
                    //               return callback(err);
                    //             }
                    //             let projectFolderData = [];
                    //                   for (let i = 0; i < templateFolders.length; i++) {
                    //                       projectFolderData.push({
                    //                           'project_id': newProjectData._id,
                    //                           'name': templateFolders[i].name,
                    //                           'user_id': user_id,
                    //                           'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    //                       });
                    //               }

                    //               ProjectFolderCollection.insertMany(projectFolderData, (err, pfResult) => {
                    //                   if (err) {
                    //                       return callback(err);
                    //                   }
                    //               });

                    //          });

                    //     });
                    // }
                  });
                }
              }
            );

            // let orderItems = OrderItemCollection({
            //     'order_id': newOrderData._id,
            //     'template_id': cartResult[i].template_id,
            //     'quantity': cartResult[i].quantity,
            //     'quality': cartResult[i].quality,
            //     'pages': cartResult[i].pages,
            //     'type': cartResult[i].type,
            //     'binding': cartResult[i].binding,
            //     'price': cartResult[i].price,
            //     //'total_price': cartResult[i].total_price,
            //     'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            // });
            // orderItems.save((err,orderItemData) => {
            //     if (err) {
            //         return callback(err);
            //      }
            //      if(cartResult[i].project_id.length>0) {
            //      let projectUpdate = {
            //         'orderitem_id': orderItems._id,
            //         'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
            //     };
            //     ProjectCollection.findByIdAndUpdate({ "_id": cartResult[i].project_id },projectUpdate, (err, projectResult) => {
            //         if (err) {
            //             callback(err);
            //         }
            //     });
            // } else {
            //     let newProjectData = new ProjectCollection({
            //         'template_id': cartResult[i].template_id,
            //         'name': cartResult[i].template_id,
            //         'user_id': user_id,
            //         'orderitem_id': orderItems._id,
            //         'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            //     });
            //     newProjectData.save((err, resultProject) => {
            //         if (err) {
            //            return callback(err);
            //         }

            //     });
            // }
            // });
            // orderItems.push({
            //     'order_id': newOrderData._id,
            //     'template_id': cartResult[i].template_id,
            //     'quantity': cartResult[i].quantity,
            //     'paper_size': cartResult[i].paper_size,
            //     'pages': cartResult[i].pages,
            //     'paper_type': cartResult[i].paper_type,
            //     'price': cartResult[i].price,
            //     'total_price': cartResult[i].total_price,
            //     'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            // });
          }

          // OrderItemCollection.insertMany(orderItems, (err, orderItemsResult) => {
          //     if (err) {
          //         return callback(err);
          //     }

          //     CartCollection.deleteMany({ user_id: user_id }, (err, delresult) => {
          //         if (err) {
          //            return callback(err);
          //         }

          //     });

          // });

          // CartCollection.deleteMany({ user_id: user_id }, (err, delresult) => {
          //     if (err) {
          //        return callback(err);
          //     }

          // });

          cb(null, {
            //promodata: payload.promodata,
            //cart: payload.cart,
            //total_amount: payload.total_amount,
            order: orderdata,
            order_id: newOrderData._id
          });
        });
      },

      function getorderitems(payload, cb) {
        console.log(payload.order_id);
        const sleep = async () => {
          await new Promise(r => setTimeout(r, 2000));
        };
        sleep().then(() => {
          OrderItemCollection.aggregate([
            {
              $match: {
                $and: [{ order_id: mongoose.Types.ObjectId(payload.order_id) }]
              }
            },

            {
              $lookup: {
                from: 'templates',
                as: 'template',
                let: { template_id: '$template_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$template_id'] } } },
                  { $project: { _id: 0, name: 1, short_description: 1 } }
                ]
              }
            },
            { $unwind: '$template' },

            {
              $lookup: {
                from: 'template_images',
                as: 'template_image',
                let: { template_id: '$template_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$template_id', '$$template_id'] }
                    }
                  }
                ]
              }
            },
            {
              $set: {
                template_image: { $arrayElemAt: ['$template_image.image', 0] }
              }
            },
            {
              $project: {
                _id: 1,
                order_id: 1,
                template_id: 1,
                quantity: 1,
                quality: 1,
                pages: 1,
                type: 1,
                binding: 1,
                price: 1,
                express_delivery: 1,
                remove_logo: 1,
                template: 1
              }
            }
          ]).exec((err, itemsResult) => {
            if (err) {
              callback(err);
            }

            cb(null, {
              order: payload.order,
              orderitems: itemsResult
            });
          });
        });
        //    console.log(payload.order_id)
        //    const sleep = async () => {
        //     await new Promise(r => setTimeout(r, 2000));
        //      }
        //      sleep().then(() => {
        //             OrderItemCollection.find({'order_id': mongoose.Types.ObjectId(payload.order_id)}, (err, itemsResult) => {
        //                 if (err) {
        //                 return callback(err);
        //                 }
        //                 console.log(itemsResult);
        //                     cb(null, {
        //                         order: payload.order,
        //                         orderitems: itemsResult
        //                     });

        //             })
        //         })
      },

      function userdata(payload, cb) {
        UserCollection.aggregate([
          {
            $match: {
              $and: [{ _id: mongoose.Types.ObjectId(payload.order.user_id) }]
            }
          },
          {
            $project: {
              _id: 0,
              name: { $concat: ['$first_name', ' ', '$last_name'] },
              email: 1
            }
          }
        ]).exec((err, userdata) => {
          if (err) {
            callback(err);
          }

          cb(null, {
            order: payload.order,
            orderitems: payload.orderitems,
            userdata: userdata
          });
        });
      }
    ];

    async.waterfall(order, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Order created successfully.',
        data: results
      });
    });
  }

  createOrder1(user_id, data, callback) {
    let percentage = 0,
      promo_code_discount = 0,
      minimum_cart_amount = 0,
      maximum_discount_amount = 0;
    let promo_type = '';

    PromoCodeCollection.find(
      { promo_code: data.promo_code },
      (err, promocodeResult) => {
        if (err) {
          return callback(err);
        }

        promo_type = promocodeResult[0].type;
        if (promo_type == 'percentage') {
          percentage = promocodeResult[0].percentage;
        } else {
          promo_code_discount = promocodeResult[0].discount_amount;
        }
        minimum_cart_amount = promocodeResult[0].minimum_cart_amount;
        maximum_discount_amount = promocodeResult[0].maximum_discount_amount;
      }
    );
    console.log(promo_type);
    callback(null, { data: promo_type });

    PromoCodeCollection.find(
      { promo_code: data.promo_code },
      (err, promocodeResult) => {
        if (err) {
          return callback(err);
        }

        promo_type = promocodeResult[0].type;
        if (promo_type == 'percentage') {
          percentage = promocodeResult[0].percentage;
        } else {
          promo_code_discount = promocodeResult[0].discount_amount;
        }
        minimum_cart_amount = promocodeResult[0].minimum_cart_amount;
        maximum_discount_amount = promocodeResult[0].maximum_discount_amount;

        CartCollection.find({ user_id: user_id }, (err, cartResult) => {
          if (err) {
            return callback(err);
          }
          let orderItems = [];
          for (let i = 0; i < cartResult.length; i++) {
            orderItems.push({
              order_id: newOrderData._id,
              template_id: cartResult[i].template_id,
              quantity: cartResult[i].quantity,
              paper_size: cartResult[i].paper_size,
              pages: cartResult[i].pages,
              paper_type: cartResult[i].paper_type,
              price: cartResult[i].price,
              total_price: cartResult[i].total_price,
              created_at: moment().format('YYYY-MM-DD HH:mm:ss')
            });
          }
        });
      }
    );

    // let newOrderData = new OrderCollection({
    //     'user_id': user_id,
    //     'tracking_id': data.tracking_id,
    //     'total_amount' : data.total_amount,
    //     'promo_code': data.promo_code,
    //     'promo_code_discount': data.promo_code_discount,
    //     'shipping_method' : data.shipping_method,
    //     'shipping_amount' : data.shipping_amount,
    //     'shipping_address' : data.shipping_address,
    //     'final_amount' : data.final_amount,
    //     'payment_method' : data.payment_method,
    //     'status' : data.status,
    //     'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
    // });
    //        newOrderData.save((err, result) => {
    //         if (err) {
    //            return callback(err);
    //         }

    //             CartCollection.find({user_id: user_id}, (err, cartResult) => {
    //                 if (err) {
    //                     return callback(err);
    //                 }
    //                 let orderItems = [];
    //                     for (let i = 0; i < cartResult.length; i++) {
    //                         orderItems.push({
    //                             'order_id': newOrderData._id,
    //                             'template_id': cartResult[i].template_id,
    //                             'quantity': cartResult[i].quantity,
    //                             'paper_size': cartResult[i].paper_size,
    //                             'pages': cartResult[i].pages,
    //                             'paper_type': cartResult[i].paper_type,
    //                             'price': cartResult[i].price,
    //                             'total_price': cartResult[i].total_price,
    //                             'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
    //                         });
    //                     }

    //                     OrderItemCollection.insertMany(orderItems, (err, orderItemsResult) => {
    //                         if (err) {
    //                             return callback(err);
    //                         }

    //                         CartCollection.deleteMany({ user_id: user_id }, (err, delresult) => {
    //                             if (err) {
    //                                return callback(err);
    //                             }

    //                         });

    //                     });
    //             });

    //            return callback(null, {
    //                 message: 'Order created successfully.',
    //                 data: result
    //             });

    //     });
  }

  createOrder_ORIGINAL(user_id, data, callback) {
    let newOrderData = new OrderCollection({
      user_id: user_id,
      tracking_id: data.tracking_id,
      total_amount: data.total_amount,
      promo_code: data.promo_code,
      promo_code_discount: data.promo_code_discount,
      shipping_method: data.shipping_method,
      shipping_amount: data.shipping_amount,
      shipping_address: data.shipping_address,
      final_amount: data.final_amount,
      payment_method: data.payment_method,
      status: data.status,
      created_at: moment().format('YYYY-MM-DD HH:mm:ss')
    });
    newOrderData.save((err, result) => {
      if (err) {
        return callback(err);
      }

      CartCollection.find({ user_id: user_id }, (err, cartResult) => {
        if (err) {
          return callback(err);
        }
        let orderItems = [];
        for (let i = 0; i < cartResult.length; i++) {
          orderItems.push({
            order_id: newOrderData._id,
            template_id: cartResult[i].template_id,
            quantity: cartResult[i].quantity,
            paper_size: cartResult[i].paper_size,
            pages: cartResult[i].pages,
            paper_type: cartResult[i].paper_type,
            price: cartResult[i].price,
            total_price: cartResult[i].total_price,
            created_at: moment().format('YYYY-MM-DD HH:mm:ss')
          });
        }

        OrderItemCollection.insertMany(orderItems, (err, orderItemsResult) => {
          if (err) {
            return callback(err);
          }

          CartCollection.deleteMany({ user_id: user_id }, (err, delresult) => {
            if (err) {
              return callback(err);
            }
          });
        });
      });

      return callback(null, {
        message: 'Order created successfully.',
        data: result
      });
    });
  }

  getAllOrder(user_id, callback) {
    const allorders = [
      function getorders(cb) {
        OrderCollection.aggregate(
          [
            {
              $match: {
                $and: [
                  { user_id: mongoose.Types.ObjectId(user_id) },
                  { status: 'paid' }
                ]
              }
            },

            // {
            //     $lookup: {
            //         from: "order_items",
            //         as: "order_items",
            //         let: {order_id: "$_id"},
            //         pipeline: [
            //             {$match: {$expr: {$eq: ["$order_id", "$$order_id"]}}},

            //         ]

            //     }
            // },
            //     {
            //         $project:
            //             { _id: 1, user_id: 1, total_amount: 1, promo_code: 1, promo_code_discount: 1, shipping_method: 1, shipping_amount: 1, shipping_address: 1,final_amount: 1, payment_method: 1, status: 1, paid_amount: 1, order_items: 1, created_at: 1, updated_at: 1 }
            //     }], function (err, result) {
            {
              $lookup: {
                from: 'order_items',
                as: 'order_items',
                let: { order_id: '$_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$order_id', '$$order_id'] } } },

                  {
                    $lookup: {
                      from: 'templates',
                      as: 'template',
                      let: { template_id: '$template_id' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$template_id'] } }
                        },
                        { $project: { _id: 0, name: 1, short_description: 1 } }
                      ]
                    }
                  },
                  { $unwind: '$template' },

                  {
                    $lookup: {
                      from: 'template_images',
                      as: 'template_image',
                      let: { template_id: '$template_id' },
                      pipeline: [
                        {
                          $match: {
                            $expr: { $eq: ['$template_id', '$$template_id'] }
                          }
                        }
                      ]
                    }
                  },
                  {
                    $set: {
                      template_image: {
                        $arrayElemAt: ['$template_image.image', 0]
                      }
                    }
                  }
                ]
              }
            },

            // {
            //     $lookup: {
            //         from: "users",
            //         as: "userdata",
            //         let: {user_id: "$user_id"},
            //         pipeline: [
            //             {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
            //             {$project: { _id: 0, name: {$concat: ["$first_name", " ", "$last_name"]}, email: 1,}},
            //         ]

            //     }
            // },
            {
              $project: {
                _id: 1,
                user_id: 1,
                total_amount: 1,
                promo_code: 1,
                promo_code_discount: 1,
                shipping_method: 1,
                shipping_amount: 1,
                shipping_address: 1,
                final_amount: 1,
                payment_method: 1,
                status: 1,
                paid_amount: 1,
                order_items: 1,
                userdata: 1,
                created_at: 1,
                updated_at: 1
              }
            }
          ],
          function (err, result) {
            if (err) {
              callback(err);
            }

            if (result) {
              // result.__v = undefined;
              // callback(null, {
              //     'message': 'All Orders fetched successfully',
              //     'data': result
              // });
              cb(null, {
                orders: result
              });
            }
          }
        );
      },

      function userdata(payload, cb) {
        UserCollection.aggregate([
          {
            $match: {
              $and: [{ _id: mongoose.Types.ObjectId(user_id) }]
            }
          },
          {
            $project: {
              _id: 0,
              name: { $concat: ['$first_name', ' ', '$last_name'] },
              email: 1
            }
          }
        ]).exec((err, userdata) => {
          if (err) {
            callback(err);
          }

          cb(null, {
            orders: payload.orders,
            userdata: userdata
          });
        });
      }
    ];

    async.waterfall(allorders, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'All Orders fetched successfully.',
        data: results
      });
    });
  }

  updatePayment(data, callback) {
    const paymentupdate = [
      function getorder(cb) {
        OrderCollection.aggregate([
          {
            $match: {
              $and: [{ _id: mongoose.Types.ObjectId(data.order_id) }]
            }
          },

          {
            $lookup: {
              from: 'order_items',
              as: 'order_items',
              let: { order_id: '$_id' },
              pipeline: [
                { $match: { $expr: { $eq: ['$order_id', '$$order_id'] } } },

                {
                  $lookup: {
                    from: 'templates',
                    as: 'template',
                    let: { template_id: '$template_id' },
                    pipeline: [
                      { $match: { $expr: { $eq: ['$_id', '$$template_id'] } } },
                      { $project: { _id: 0, name: 1, short_description: 1 } }
                    ]
                  }
                },
                { $unwind: '$template' },

                {
                  $lookup: {
                    from: 'template_images',
                    as: 'template_image',
                    let: { template_id: '$template_id' },
                    pipeline: [
                      {
                        $match: {
                          $expr: { $eq: ['$template_id', '$$template_id'] }
                        }
                      }
                    ]
                  }
                },
                {
                  $set: {
                    template_image: {
                      $arrayElemAt: ['$template_image.image', 0]
                    }
                  }
                }
              ]
            }
          },

          {
            $lookup: {
              from: 'users',
              as: 'userdata',
              let: { user_id: '$user_id' },
              pipeline: [
                { $match: { $expr: { $eq: ['$_id', '$$user_id'] } } },
                {
                  $project: {
                    _id: 0,
                    name: { $concat: ['$first_name', ' ', '$last_name'] },
                    email: 1
                  }
                }
              ]
            }
          },
          {
            $project: {
              _id: 1,
              user_id: 1,
              total_amount: 1,
              promo_code: 1,
              promo_code_discount: 1,
              shipping_method: 1,
              shipping_amount: 1,
              shipping_address: 1,
              final_amount: 1,
              payment_method: 1,
              status: 1,
              paid_amount: 1,
              project_name: 1,
              event_date: 1,
              order_items: 1,
              userdata: 1,
              created_at: 1,
              updated_at: 1
            }
          }
        ]).exec((err, result) => {
          if (err) {
            callback(err);
          }

          cb(null, { order: result[0] });
        });
      },

      function paymentcheck(payload, cb) {
        if (payload.order.status != 'paid') {
          stripe.checkout.sessions.retrieve(data.session_id, (err, session) => {
            if (err) {
              return callback({
                message: 'Payment Session ID not exists!',
                data: payload.order
              });
            }

            if (
              session.payment_status == 'paid' &&
              session.client_reference_id == data.order_id &&
              session.amount_total / 100 == payload.order.final_amount
            ) {
              let paymentUpdate = {
                paid_amount: session.amount_total / 100,
                status: 'paid',
                updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
              };

              OrderCollection.updateOne(
                { _id: mongoose.Types.ObjectId(data.order_id) },
                paymentUpdate,
                (err, res) => {
                  if (err) {
                    return callback(err);
                  }

                  if (res) {
                    // CartCollection.deleteMany({ user_id: payload.order.user_id }, (err, delresult) => {
                    //     if (err) {
                    //        return callback(err);
                    //     }

                    // });

                    OrderItemCollection.find(
                      { order_id: mongoose.Types.ObjectId(data.order_id) },
                      (err, orderItems) => {
                        if (err) {
                          return callback(err);
                        }
                        if (orderItems) {
                          for (let i = 0; i < orderItems.length; i++) {
                            CartCollection.findOne(
                              {
                                user_id: payload.order.user_id,
                                template_id: orderItems[i].template_id
                              },
                              (err, cartResult) => {
                                console.log(cartResult);
                                if (err) {
                                  return callback(err);
                                }
                                if (
                                  cartResult.project_id &&
                                  cartResult.project_id.length > 0
                                ) {
                                  let projectUpdate = {
                                    orderitem_id: orderItems[i].id,
                                    updated_at: moment().format(
                                      'YYYY-MM-DD HH:mm:ss'
                                    )
                                  };
                                  ProjectCollection.findByIdAndUpdate(
                                    { _id: cartResult.project_id },
                                    projectUpdate,
                                    (err, projectResult) => {
                                      if (err) {
                                        callback(err);
                                      }
                                    }
                                  );
                                } else {
                                  let newProjectData = new ProjectCollection({
                                    template_id: orderItems[i].template_id,
                                    //    'name': payload.order.project_name,
                                    //    'event_date': payload.order.event_date,
                                    name: cartResult.project_name,
                                    event_date: cartResult.event_date,
                                    user_id: payload.order.user_id,
                                    orderitem_id: orderItems[i].id,
                                    status: 'ordered',
                                    created_at: moment().format(
                                      'YYYY-MM-DD HH:mm:ss'
                                    )
                                  });
                                  newProjectData.save((err, resultProject) => {
                                    if (err) {
                                      return callback(err);
                                    }
                                    TemplateFolderCollection.find(
                                      {
                                        template_id: orderItems[i].template_id
                                      },
                                      (err, templateFolders) => {
                                        if (err) {
                                          return callback(err);
                                        }
                                        let projectFolderData = [];
                                        for (
                                          let i = 0;
                                          i < templateFolders.length;
                                          i++
                                        ) {
                                          projectFolderData.push({
                                            project_id: newProjectData._id,
                                            name: templateFolders[i].name,
                                            user_id: payload.order.user_id,
                                            created_at: moment().format(
                                              'YYYY-MM-DD HH:mm:ss'
                                            )
                                          });
                                        }

                                        ProjectFolderCollection.insertMany(
                                          projectFolderData,
                                          (err, pfResult) => {
                                            if (err) {
                                              return callback(err);
                                            }
                                            CartCollection.deleteOne(
                                              { _id: cartResult._id },
                                              (err, delresult) => {
                                                if (err) {
                                                  return callback(err);
                                                }
                                              }
                                            );
                                          }
                                        );
                                      }
                                    );
                                  });
                                }
                              }
                            );
                            //         let projectStatus = {
                            //             'status': 'ordered',
                            //             'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                            //         };

                            //   ProjectCollection.updateOne({ orderitem_id: mongoose.Types.ObjectId(orderItems[i].id) }, projectStatus, (err, psUpdate) => {
                            //       if (err) {
                            //           return callback(err);
                            //       }
                            //   });
                          }
                        }
                      }
                    );

                    //  CartCollection.deleteMany({ user_id: payload.order.user_id }, (err, delresult) => {
                    //     if (err) {
                    //        return callback(err);
                    //     }

                    // });

                    OrderCollection.aggregate(
                      [
                        {
                          $match: {
                            $and: [
                              { _id: mongoose.Types.ObjectId(data.order_id) }
                            ]
                          }
                        },

                        {
                          $lookup: {
                            from: 'order_items',
                            as: 'order_items',
                            let: { order_id: '$_id' },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ['$order_id', '$$order_id'] }
                                }
                              },

                              {
                                $lookup: {
                                  from: 'templates',
                                  as: 'template',
                                  let: { template_id: '$template_id' },
                                  pipeline: [
                                    {
                                      $match: {
                                        $expr: {
                                          $eq: ['$_id', '$$template_id']
                                        }
                                      }
                                    },
                                    {
                                      $project: {
                                        _id: 0,
                                        name: 1,
                                        short_description: 1
                                      }
                                    }
                                  ]
                                }
                              },
                              { $unwind: '$template' },

                              {
                                $lookup: {
                                  from: 'template_images',
                                  as: 'template_image',
                                  let: { template_id: '$template_id' },
                                  pipeline: [
                                    {
                                      $match: {
                                        $expr: {
                                          $eq: ['$template_id', '$$template_id']
                                        }
                                      }
                                    }
                                  ]
                                }
                              },
                              {
                                $set: {
                                  template_image: {
                                    $arrayElemAt: ['$template_image.image', 0]
                                  }
                                }
                              }
                            ]
                          }
                        },

                        {
                          $lookup: {
                            from: 'users',
                            as: 'userdata',
                            let: { user_id: '$user_id' },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ['$_id', '$$user_id'] }
                                }
                              },
                              {
                                $project: {
                                  _id: 0,
                                  name: {
                                    $concat: ['$first_name', ' ', '$last_name']
                                  },
                                  email: 1
                                }
                              }
                            ]
                          }
                        },
                        {
                          $project: {
                            _id: 1,
                            user_id: 1,
                            total_amount: 1,
                            promo_code: 1,
                            promo_code_discount: 1,
                            shipping_method: 1,
                            shipping_amount: 1,
                            shipping_address: 1,
                            final_amount: 1,
                            payment_method: 1,
                            status: 1,
                            paid_amount: 1,
                            order_items: 1,
                            userdata: 1,
                            created_at: 1,
                            updated_at: 1
                          }
                        }
                      ],
                      function (err, result) {
                        if (err) {
                          callback(err);
                        }

                        fs.readFile(
                          './emailtemplate/ordertemplate.html',
                          'utf8',
                          (err, content) => {
                            if (err) {
                              return callback(err);
                            }

                            let htmlcontent = content;

                            let order_items_div = '';

                            for (
                              let i = 0;
                              i < result[0].order_items.length;
                              i++
                            ) {
                              order_items_div +=
                                '<div style="padding: 24px;display: flex;gap: 12px;"> <div class="img" style="width: 18%;"><img src="https://d2qs6wfbkerq2c.cloudfront.net/' +
                                result[0].order_items[i].template_image +
                                '" alt="img" style="width: 100%;"></div><div class="content" style="width: 82%;display: flex;flex-direction: column;justify-content: space-between;"><div><h6 style="font-family: Inter;font-weight: 700;color: #520B51;font-size: 12px;line-height: 128%;padding-bottom: 2px;">' +
                                result[0].order_items[i].template.name +
                                '</h6><p style="font-family: Inter;font-weight: 400;color: #808080;font-size: 12px;line-height: 20px;">' +
                                result[0].order_items[i].pages +
                                ' pages, ' +
                                result[0].order_items[i].quality +
                                ', ' +
                                result[0].order_items[i].quantity +
                                ' copies</p></div> <div style="display: flex;justify-content: space-between;padding-bottom: 5px;"><p style="font-family: Inter;font-weight: 400;color: #808080;font-size: 12px;line-height: 20px;">Total</p><a href="#" style="color: #DA348F;font-family: Inter;font-weight: 400;text-decoration: none;">$' +
                                result[0].order_items[i].price +
                                '</a></div></div>';
                            }

                            htmlcontent = htmlcontent.replace(
                              '{user}',
                              result[0].userdata[0].name
                            );
                            htmlcontent = htmlcontent.replace(
                              '{order_id}',
                              result[0]._id
                            );
                            htmlcontent = htmlcontent.replace(
                              '{order_data}',
                              order_items_div
                            );
                            htmlcontent = htmlcontent.replace(
                              '{website_url}',
                              'https://stage.yougazine.com/en/get-started/introduction'
                            );

                            let message = {
                              to: result[0].userdata[0].email,
                              subject: 'Your order data',
                              html: htmlcontent
                            };

                            mail.send(message, (err, result) => {
                              if (err) {
                                return callback(err);
                              }

                              console.log('order mail sent.');
                            });
                          }
                        );

                        cb(null, {
                          message: 'Payment updated successfully',
                          data: result[0]
                        });
                      }
                    );
                  }
                }
              );
            } else {
              return callback({
                message: 'Not a valid payment',
                data: payload.order
              });
            }
          });
        } else {
          cb(null, { data: payload.order });
        }
      }
    ];

    async.waterfall(paymentupdate, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Payment updated successfully',
        data: results.data
      });
    });

    //     OrderCollection.findOne({ "_id": data.order_id }, (err, order) => {
    //         if (err) {
    //            return callback(err);
    //         }

    //         if(order) {

    //     // stripe.paymentIntents.retrieve(
    //         stripe.checkout.sessions.retrieve(
    //         data.session_id, (err, session) => {
    //             if(err) {
    //                 console.log(err)
    //                 return callback({message: 'Payment Session ID not exists!'});
    //             }
    //             console.log(session)
    //             if(session.payment_status =='paid' && session.client_reference_id==data.order_id && session.amount_total/100==order.final_amount) {
    //                 let paymentUpdate = {
    //                     'paid_amount': session.amount_total/100,
    //                     'status': 'paid',
    //                     'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
    //                 };
    //                 // OrderCollection.findOne({ "_id": data.order_id }, (err, order) => {
    //                 //     if (err) {
    //                 //        return callback(err);
    //                 //     }

    //                 //     if(order) {

    //                         OrderCollection.updateOne({ _id: mongoose.Types.ObjectId(data.order_id) }, paymentUpdate, (err, res) => {
    //                             if (err) {
    //                             return callback(err);
    //                             }

    //                             if (res) {

    //                                 // return callback(null, {
    //                                 //         message: 'Payment updated successfully.',

    //                                 //     });

    //                                 OrderCollection.aggregate([
    //                                     {
    //                                         $match: {
    //                                             $and: [
    //                                                 { _id: mongoose.Types.ObjectId(data.order_id) },
    //                                             ]
    //                                         },
    //                                     },

    //                                     {
    //                                         $lookup: {
    //                                             from: "order_items",
    //                                             as: "order_items",
    //                                             let: {order_id: "$_id"},
    //                                             pipeline: [
    //                                                 {$match: {$expr: {$eq: ["$order_id", "$$order_id"]}}},

    //                                                 {
    //                                                     $lookup: {
    //                                                         from: "templates",
    //                                                         as: "template",
    //                                                         let: {template_id: "$template_id"},
    //                                                         pipeline: [
    //                                                             {$match: {$expr: {$eq: ["$_id", "$$template_id"]}}},
    //                                                             { $project : { _id: 0, name: 1, short_description: 1 } }
    //                                                         ]

    //                                                     }
    //                                                 },
    //                                                 { "$unwind": "$template" },
    //                                             ]

    //                                         }
    //                                     },

    //                                     {
    //                                         $lookup: {
    //                                             from: "users",
    //                                             as: "userdata",
    //                                             let: {user_id: "$user_id"},
    //                                             pipeline: [
    //                                                 {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
    //                                                 {$project: { _id: 0, name: {$concat: ["$first_name", " ", "$last_name"]}, email: 1,}},
    //                                             ]

    //                                         }
    //                                     },
    //                                         {
    //                                             $project:
    //                                                 { _id: 1, user_id: 1, total_amount: 1, promo_code: 1, promo_code_discount: 1, shipping_method: 1, shipping_amount: 1, shipping_address: 1,final_amount: 1, payment_method: 1, status: 1, paid_amount: 1, order_items: 1, userdata: 1, created_at: 1, updated_at: 1 }
    //                                         }], function (err, result) {
    //                                             if (err) {
    //                                                 callback(err);
    //                                             }

    //                                                 callback(null, {
    //                                                     'message': 'Payment updated successfully',
    //                                                     'data': result
    //                                                 });

    //                                         });

    //                            }
    //                        });
    //                 //     } else {
    //                 //         return callback({message: 'Order data not found'});
    //                 //     }
    //                 // });
    //             } else {
    //                 return callback({message: 'Not a valid payment'})
    //             }
    //         });
    //     } else {
    //         return callback({message: 'Order data not found'});
    //     }
    // });

    // let paymentUpdate = {
    //     'paid_amount': data.paid_amount,
    //     'status': 'paid',
    //     'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
    // };
    // OrderCollection.findOne({ "_id": data.order_id }, (err, order) => {
    //     if (err) {
    //        return callback(err);
    //     }

    //     if(order) {

    //         OrderCollection.updateOne({ _id: mongoose.Types.ObjectId(data.order_id) }, paymentUpdate, (err, res) => {
    //             if (err) {
    //             return callback(err);
    //             }

    //             if (res) {

    //                 return callback(null, {
    //                         message: 'Payment updated successfully.',

    //                     });

    //            }
    //        });
    //     } else {
    //         return callback({message: 'Order data not found'});
    //     }
    // });
  }

  getOrder(user_id, order_id, callback) {
    OrderCollection.aggregate(
      [
        {
          $match: {
            $and: [
              { user_id: mongoose.Types.ObjectId(user_id) },
              { _id: mongoose.Types.ObjectId(order_id) }
            ]
          }
        },

        {
          $lookup: {
            from: 'order_items',
            as: 'order_items',
            let: { order_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$order_id', '$$order_id'] } } },

              {
                $lookup: {
                  from: 'templates',
                  as: 'template',
                  let: { template_id: '$template_id' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$template_id'] } } },
                    { $project: { _id: 0, name: 1, short_description: 1 } }
                  ]
                }
              },
              { $unwind: '$template' },

              {
                $lookup: {
                  from: 'template_images',
                  as: 'template_image',
                  let: { template_id: '$template_id' },
                  pipeline: [
                    {
                      $match: {
                        $expr: { $eq: ['$template_id', '$$template_id'] }
                      }
                    }
                  ]
                }
              },
              {
                $set: {
                  template_image: {
                    $arrayElemAt: ['$template_image.image', 0]
                  }
                }
              }
            ]
          }
        },

        {
          $lookup: {
            from: 'users',
            as: 'userdata',
            let: { user_id: '$user_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$user_id'] } } },
              {
                $project: {
                  _id: 0,
                  name: { $concat: ['$first_name', ' ', '$last_name'] },
                  email: 1
                }
              }
            ]
          }
        },
        {
          $project: {
            _id: 1,
            user_id: 1,
            total_amount: 1,
            promo_code: 1,
            promo_code_discount: 1,
            shipping_method: 1,
            shipping_amount: 1,
            shipping_address: 1,
            final_amount: 1,
            payment_method: 1,
            status: 1,
            paid_amount: 1,
            order_items: 1,
            userdata: 1,
            created_at: 1,
            updated_at: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result.length > 0) {
          callback(null, {
            message: 'Order data fetched successfully',
            data: result
          });
        } else {
          callback({
            message: 'Order data does not exists'
          });
        }
      }
    );
  }

  getAllOrdersAdmin(callback) {
    const allorders = [
      function getorders(cb) {
        OrderCollection.aggregate(
          [
            {
              $lookup: {
                from: 'order_items',
                as: 'order_items',
                let: { order_id: '$_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$order_id', '$$order_id'] } } },

                  {
                    $lookup: {
                      from: 'templates',
                      as: 'template',
                      let: { template_id: '$template_id' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$template_id'] } }
                        },
                        { $project: { _id: 0, name: 1, short_description: 1 } }
                      ]
                    }
                  },
                  { $unwind: '$template' },

                  {
                    $lookup: {
                      from: 'template_images',
                      as: 'template_image',
                      let: { template_id: '$template_id' },
                      pipeline: [
                        {
                          $match: {
                            $expr: { $eq: ['$template_id', '$$template_id'] }
                          }
                        }
                      ]
                    }
                  },
                  {
                    $set: {
                      template_image: {
                        $arrayElemAt: ['$template_image.image', 0]
                      }
                    }
                  }
                ]
              }
            },

            {
              $lookup: {
                from: 'users',
                as: 'userdata',
                let: { user_id: '$user_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$user_id'] } } },
                  {
                    $project: {
                      _id: 0,
                      name: { $concat: ['$first_name', ' ', '$last_name'] },
                      email: 1
                    }
                  }
                ]
              }
            },
            {
              $project: {
                _id: 1,
                user_id: 1,
                total_amount: 1,
                promo_code: 1,
                promo_code_discount: 1,
                shipping_method: 1,
                shipping_amount: 1,
                shipping_address: 1,
                final_amount: 1,
                payment_method: 1,
                status: 1,
                paid_amount: 1,
                order_items: 1,
                userdata: 1,
                created_at: 1,
                updated_at: 1
              }
            }
          ],
          function (err, result) {
            if (err) {
              callback(err);
            }

            if (result) {
              cb(null, {
                orders: result
              });
            }
          }
        );
      }
    ];

    async.waterfall(allorders, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'All Orders fetched successfully.',
        data: results
      });
    });
  }

  getOrderAdmin(order_id, callback) {
    OrderCollection.aggregate(
      [
        {
          $match: {
            $and: [{ _id: mongoose.Types.ObjectId(order_id) }]
          }
        },

        {
          $lookup: {
            from: 'order_items',
            as: 'order_items',
            let: { order_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$order_id', '$$order_id'] } } },

              {
                $lookup: {
                  from: 'templates',
                  as: 'template',
                  let: { template_id: '$template_id' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$template_id'] } } },
                    { $project: { _id: 0, name: 1, short_description: 1 } }
                  ]
                }
              },
              { $unwind: '$template' },

              {
                $lookup: {
                  from: 'template_images',
                  as: 'template_image',
                  let: { template_id: '$template_id' },
                  pipeline: [
                    {
                      $match: {
                        $expr: { $eq: ['$template_id', '$$template_id'] }
                      }
                    }
                  ]
                }
              },
              {
                $set: {
                  template_image: {
                    $arrayElemAt: ['$template_image.image', 0]
                  }
                }
              }
            ]
          }
        },

        {
          $lookup: {
            from: 'users',
            as: 'userdata',
            let: { user_id: '$user_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$user_id'] } } },
              {
                $project: {
                  _id: 0,
                  name: { $concat: ['$first_name', ' ', '$last_name'] },
                  email: 1
                }
              }
            ]
          }
        },
        {
          $project: {
            _id: 1,
            user_id: 1,
            total_amount: 1,
            promo_code: 1,
            promo_code_discount: 1,
            shipping_method: 1,
            shipping_amount: 1,
            shipping_address: 1,
            final_amount: 1,
            payment_method: 1,
            status: 1,
            paid_amount: 1,
            order_items: 1,
            userdata: 1,
            created_at: 1,
            updated_at: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result.length > 0) {
          callback(null, {
            message: 'Order data fetched successfully',
            data: result
          });
        } else {
          callback({
            message: 'Order data does not exists'
          });
        }
      }
    );
  }

  async getQuickEstimate(data, callback) {
    const originPostalCode = process.env.CANADA_POST_ORIGIN_POSTALCODE;
    const postalCode = data.postalCode;
    const numCopies = data.numCopies;
    const numPages = data.numPages;
    const paperSize = data.paperSize;

    if (!postalCode || !numCopies || !numPages || !paperSize) {
      return callback({
        message: 'Postal code, numCopies, numPages, paperSize are required.'
      });
    }

    switch (paperSize.toLowerCase()) {
      case 'a5':
      case '7.8 x 7.8':
      case '8.5 x 11':
        break;
      default:
        return callback({ message: 'Invalid paper size' });
    }

    if (!username || !password || !mailedBy) {
      return callback({ message: 'server error' });
    }

    try {
      const serviceUrl = 'https://ct.soa-gw.canadapost.ca/rs/ship/price';
      const postalCodeDetails = await getLocationFromPostalCode(postalCode);
      if (!postalCodeDetails) {
        return callback({ message: 'Invalid postal code' });
      }
      const { countryCode } = postalCodeDetails;
      const { totalWeightKg: weight } = calculateMagazineWeight(
        numCopies,
        numPages,
        paperSize
      );

      const xmlRequest = getXmlRequestQuickEstimate(
        countryCode,
        postalCode,
        weight,
        mailedBy,
        originPostalCode
      );
      axios({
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
      })
        .then(response => {
          const responseXML = response.data;
          xml2js.parseString(
            responseXML,
            { explicitArray: false },
            (err, result) => {
              if (err) {
                console.error('Failed loading XML:', err);
                console.error(responseXML);
                return callback({ message: 'server error' });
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

                const messages =
                  result['mailing-scenario']?.['messages']?.message;
                if (messages) {
                  messages.forEach(message => {
                    console.log('Error Code:', message.code);
                    console.log('Error Msg:', message.description);
                    const errorCode = message.code;
                    const description = message.description;
                    resultResponse.push({ errorCode, description });
                  });
                }

                return callback(null, {
                  message: 'success',
                  data: { ...resultResponse, weight: `${weight}kg` }
                });
              }
            }
          );
        })
        .catch(error => {
          console.log('HTTP Request failed:', error.message, error);
          return callback({ message: 'server error' });
        });
    } catch (error) {
      console.log('ERROR GETTING QUICK ESTIMATE', error);
      return callback({ message: 'server error' });
    }
  }

  async createShipping(data, callback) {
    const postalCode = data.postalCode;
    const numCopies = data.numCopies;
    const numPages = data.numPages;
    const paperSize = data.paperSize;

    if (!postalCode || !numCopies || !numPages || !paperSize) {
      return callback({
        message: 'Postal code, numCopies, numPages, paperSize are required.'
      });
    }

    switch (paperSize) {
      case 'a5':
      case '7.8x7.8':
      case '8x11':
        break;
      default:
        return callback({ message: 'Invalid paper size' });
    }

    if (!username || !password || !mailedBy) {
      return callback({ message: 'server error' });
    }

    try {
      const postalCodeDetails = await getLocationFromPostalCode(postalCode);
      if (!postalCodeDetails) {
        return callback({ message: 'Invalid postal code' });
      }

      const address = postalCodeDetails;
      let serviceCode = 'DOM.RP';

      const { totalWeightKg: weight } = calculateMagazineWeight(
        numCopies,
        numPages,
        paperSize
      );
      let xmlRequest = '';

      if (address.countryCode !== 'CAN') {
        serviceCode = 'USA.EP';
        const unitValue = parseInt(numCopies) / 50;
        const unitWeight = weight / unitValue;

        xmlRequest = getUSAXmlRequestCreateShipment(
          serviceCode,
          weight,
          unitWeight,
          unitValue
        );
      } else {
        xmlRequest = getXmlRequestCreateShipment(serviceCode, weight);
      }

      const serviceUrl = `https://ct.soa-gw.canadapost.ca/rs/${mailedBy}/ncshipment`;

      axios({
        method: 'post',
        url: serviceUrl,
        data: xmlRequest,
        headers: {
          'Content-Type': 'application/vnd.cpc.ncshipment-v4+xml',
          Accept: 'application/vnd.cpc.ncshipment-v4+xml'
        },
        auth: {
          username: username,
          password: password
        },
        httpsAgent: new (require('https').Agent)({
          ca: fs.readFileSync(path.resolve(__dirname, '../../.././cacert.pem'))
        })
      })
        .then(response => {
          const responseXML = response.data;

          // Parse the XML response
          xml2js.parseString(
            responseXML,
            { explicitArray: false },
            (err, result) => {
              if (err) {
                console.error('Failed loading XML:', err);
                console.error(responseXML);
                return callback({ message: 'server error' });
              } else {
                const shipment = result?.['non-contract-shipment-info'];
                const resultResponse = [];
                if (shipment) {
                  console.log('Shipment ID:', shipment['shipment-id']);
                  resultResponse.push({ shipmentId: shipment['shipment-id'] });
                  const links = shipment?.['links']?.['link'];
                  if (links) {
                    links.forEach(link => {
                      const rel = link['$'].rel;
                      const href = link['$'].href;
                      resultResponse.push({ [rel]: href });
                    });
                  }
                }

                const messages = result?.['messages']?.message;
                if (messages) {
                  messages.forEach(message => {
                    const errorCode = message.code;
                    const description = message.description;
                    resultResponse.push({ errorCode, description });
                  });
                }

                return callback(null, {
                  message: 'success',
                  data: resultResponse
                });
              }
            }
          );
        })
        .catch(error => {
          console.log(error.response);
          console.error('HTTP Request failed:', error.message);

          return callback({ message: 'server error' });
        });
    } catch (error) {
      console.log('ERROR CREATING SHIPPING', error);
      return callback({ message: 'server error' });
    }
  }

  applyPromoCode(user_id, data, callback) {
    const applypromocode = [
      function getPromoCode(cb) {
        if (data.promo_code.length > 0) {
          PromoCodeCollection.findOne(
            { promo_code: data.promo_code },
            (err, promo) => {
              if (err) {
                return callback(err);
              }
              if (promo) {
                cb(null, { promodata: promo });
              } else {
                return callback({
                  message: 'Promo Code not found.',
                  field: 'promo_code'
                });
              }
            }
          );
        } else {
          cb(null, { promodata: false });
        }
      },

      function getCart(payload, cb) {
        CartCollection.aggregate(
          [
            {
              $match: {
                $and: [{ user_id: mongoose.Types.ObjectId(user_id) }]
              }
            },
            {
              $lookup: {
                from: 'template_prices',
                as: 'price_details',
                let: { price_id: '$price_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$price_id'] } } },
                  {
                    $project: {
                      _id: 1,
                      type: 1,
                      pages: 1,
                      quantity: 1,
                      quality: 1,
                      binding: 1,
                      price: 1
                    }
                  },
                  {
                    $lookup: {
                      from: 'pages',
                      as: 'pages',
                      let: { page_id: '$pages' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } },
                        { $project: { value: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      pages: { $arrayElemAt: ['$pages.value', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'quantities',
                      as: 'quantity',
                      let: { quantity_id: '$quantity' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } }
                        },
                        { $project: { value: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      quantity: { $arrayElemAt: ['$quantity.value', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'qualities',
                      as: 'quality',
                      let: { quality_id: '$quality' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$quality_id'] } }
                        },
                        { $project: { name: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      quality: { $arrayElemAt: ['$quality.name', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'bindings',
                      as: 'binding',
                      let: { binding_id: '$binding' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$binding_id'] } }
                        },
                        { $project: { name: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      binding: { $arrayElemAt: ['$binding.name', 0] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'types',
                      as: 'type',
                      let: { type_id: '$type' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } },
                        { $project: { name: 1 } }
                      ]
                    }
                  },
                  {
                    $set: {
                      type: { $arrayElemAt: ['$type.name', 0] }
                    }
                  }
                ]
              }
            },
            { $unwind: '$price_details' },

            {
              $lookup: {
                from: 'templates',
                as: 'template',
                let: { template_id: '$template_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$template_id'] } } },
                  { $project: { category_id: 1 } }
                ]
              }
            },
            {
              $set: {
                category_id: { $arrayElemAt: ['$template.category_id', 0] }
              }
            },

            {
              $project: {
                _id: 1,
                user_id: 1,
                template_id: 1,
                quantity: 1,
                quality: 1,
                pages: 1,
                type: 1,
                binding: 1,
                price: 1,
                totla_price: 1,
                price_details: 1,
                express_delivery: 1,
                remove_logo: 1,
                created_at: 1,
                updated_at: 1,
                category_id: 1
              }
            }
          ],
          function (err, result) {
            if (err) {
              callback(err);
            }

            if (result) {
              cb(null, {
                cartNew: result,
                promodata: payload.promodata
              });
            }
          }
        );
      },

      function finalPrice(payload, cb) {
        let total_amount = 0;
        let category_match = 0;
        for (let i = 0; i < payload.cartNew.length; i++) {
          if (payload.cartNew[i].express_delivery) {
            payload.cartNew[i].price_details.price =
              payload.cartNew[i].price_details.price * 2;
          }

          if (payload.cartNew[i].remove_logo) {
            payload.cartNew[i].price_details.price =
              payload.cartNew[i].price_details.price +
              (payload.cartNew[i].price_details.quantity / 50) * 25;
          }
          total_amount = total_amount + payload.cartNew[i].price_details.price;

          if (
            payload.promodata.category_id ==
            payload.cartNew[i].category_id.toString()
          ) {
            category_match = 1;
          } else {
            category_match = 0;
          }
        }

        let promo_code_discount = 0;
        let final_amount = total_amount;
        let promo = payload.promodata;
        if (promo) {
          if (promo.category_id == null || category_match == 1) {
            if (promo.type == 'discount') {
              promo_code_discount = promo.discount_amount;
            } else {
              promo_code_discount = (final_amount * promo.percentage) / 100;
              if (promo_code_discount > promo.maximum_discount_amount) {
                promo_code_discount = promo.maximum_discount_amount;
              }
            }
            if (final_amount < promo.minimum_cart_amount) {
              return callback({
                message:
                  'Minimum cart value should be ' + promo.minimum_cart_amount
              });
            }
          }
        }

        final_amount = final_amount - promo_code_discount;

        cb(null, {
          // cartNew: payload.cartNew,
          // promodata: payload.promodata,
          final_amount: final_amount,
          discount: promo_code_discount
        });
      }
    ];

    async.waterfall(applypromocode, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: 'Final amount calculated successfully.',
        data: results
      });
    });
  }
}

module.exports = OrderModel;
