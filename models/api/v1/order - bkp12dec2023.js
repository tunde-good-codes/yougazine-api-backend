"use strict";
const OrderCollection = require("../../../collections/order");
const OrderItemCollection = require("../../../collections/order_items");
const CartCollection = require("../../../collections/cart");
const PromoCodeCollection = require("../../../collections/promo_codes");
const UploadModel = require("./upload");
const mongoose = require("mongoose");
const moment = require("moment");
const async = require("async");

class OrderModel {
  constructor() {
    this.upload = new UploadModel();
  }

  createOrder(user_id, data, callback) {
    const order = [
      function getPromoCode(cb) {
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
                message: "Promo Code not found.",
                field: "promo_code",
              });
            }
          }
        );
      },
      function getCart(payload, cb) {
        CartCollection.find({ user_id: user_id }, (err, cartResult) => {
          if (err) {
            return callback(err);
          }
          let total_amount = 0;
          if (cartResult) {
            for (let i = 0; i < cartResult.length; i++) {
              total_amount =
                total_amount + cartResult[i].price * cartResult[i].quantity;
            }
            cb(null, {
              promodata: payload.promodata,
              cart: cartResult,
              total_amount: total_amount,
            });
          }
        });
      },

      function order(payload, cb) {
        let promo_code_discount = 0;
        let final_amount = payload.total_amount;
        //let final_amount = 600;
        let promo = payload.promodata;
        if (promo) {
          if (promo.type == "discount") {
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
                "Minimum cart value should be " + promo.minimum_cart_amount,
            });
          }
          final_amount =
            final_amount - promo_code_discount + data.shipping_amount;
        }

        let newOrderData = new OrderCollection({
          user_id: user_id,
          tracking_id: data.tracking_id,
          total_amount: payload.total_amount,
          promo_code: data.promo_code,
          promo_code_discount: promo_code_discount,
          shipping_method: data.shipping_method,
          shipping_amount: data.shipping_amount,
          shipping_address: data.shipping_address,
          final_amount: final_amount,
          payment_method: data.payment_method,
          status: "pending",
          created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
        });

        newOrderData.save((err, orderdata) => {
          if (err) {
            return callback(err);
          }

          let cartResult = payload.cart;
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
              created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
            });
          }

          OrderItemCollection.insertMany(
            orderItems,
            (err, orderItemsResult) => {
              if (err) {
                return callback(err);
              }

              CartCollection.deleteMany(
                { user_id: user_id },
                (err, delresult) => {
                  if (err) {
                    return callback(err);
                  }
                }
              );
            }
          );

          cb(null, {
            //promodata: payload.promodata,
            //cart: payload.cart,
            //total_amount: payload.total_amount,
            order: orderdata,
          });
        });
      },
    ];

    async.waterfall(order, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Order created successfully.",
        data: results,
      });
    });
  }

  createOrder1(user_id, data, callback) {
    let percentage = 0,
      promo_code_discount = 0,
      minimum_cart_amount = 0,
      maximum_discount_amount = 0;
    let promo_type = "";

    PromoCodeCollection.find(
      { promo_code: data.promo_code },
      (err, promocodeResult) => {
        if (err) {
          return callback(err);
        }

        promo_type = promocodeResult[0].type;
        if (promo_type == "percentage") {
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
        if (promo_type == "percentage") {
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
              created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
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
      created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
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
            created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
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
        message: "Order created successfully.",
        data: result,
      });
    });
  }

  getAllOrder(user_id, callback) {
    OrderCollection.aggregate(
      [
        {
          $match: {
            $and: [{ user_id: mongoose.Types.ObjectId(user_id) }],
          },
        },

        {
          $lookup: {
            from: "order_items",
            as: "order_items",
            let: { order_id: "$_id" },
            pipeline: [
              { $match: { $expr: { $eq: ["$order_id", "$$order_id"] } } },
            ],
          },
        },
        {
          $project: {
            _id: 1,
            user_id: 1,
            tracking_id: 1,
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
            created_at: 1,
            updated_at: 1,
          },
        },
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          // result.__v = undefined;
          callback(null, {
            message: "All Orders fetched successfully",
            data: result,
          });
        }
      }
    );
  }

  updatePayment(data, callback) {
    let paymentUpdate = {
      paid_amount: data.paid_amount,
      status: "paid",
      updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
    };
    OrderCollection.findOne({ _id: data.order_id }, (err, order) => {
      if (err) {
        return callback(err);
      }

      if (order) {
        OrderCollection.updateOne(
          { _id: mongoose.Types.ObjectId(data.order_id) },
          paymentUpdate,
          (err, res) => {
            if (err) {
              return callback(err);
            }

            if (res) {
              return callback(null, {
                message: "Payment updated successfully.",
              });
            }
          }
        );
      } else {
        return callback({ message: "Order data not found" });
      }
    });
  }
}

module.exports = OrderModel;
