"use strict";
const CartCollection = require("../../../collections/cart");
const UploadModel = require("./upload");
const mongoose = require("mongoose");
const moment = require("moment");
const async = require("async");

class CartModel {
  constructor() {
    this.upload = new UploadModel();
  }

  createCart(user_id, data, callback) {
    CartCollection.findOne(
      { template_id: data.template_id, user_id: user_id },
      (err, cartResult) => {
        if (err) {
          return callback(err);
        }
        if (cartResult) {
          let cartUpdate = {
            user_id: user_id,
            template_id: data.template_id,
            project_id: data.project_id,
            price_id: data.price_id,
            project_name: data.project_name,
            event_date: data.event_date,
            express_delivery: data.express_delivery,
            remove_logo: data.remove_logo,
            shipping_method: data.shipping_method,
            shipping_amount: data.shipping_amount,
            shipping_address: data.shipping_address,
            updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
          };

          CartCollection.updateOne(
            { template_id: data.template_id, user_id: user_id },
            cartUpdate,
            (err, cartUpdate) => {
              if (err) {
                return callback(err);
              }

              CartCollection.findOne(
                { template_id: data.template_id, user_id: user_id },
                (err, cartResult) => {
                  if (err) {
                    return callback(err);
                  }
                  return callback(null, {
                    message: "Cart updated Successfully",
                    data: cartResult,
                  });
                }
              );
            }
          );

          // return callback(null, {
          //     message: 'Already added to Cart.',
          // });
        } else {
          let newCartData = new CartCollection({
            user_id: user_id,
            template_id: data.template_id,
            // 'quantity' : data.quantity,
            // 'quality': data.quality,
            // 'pages': data.pages,
            // 'type' : data.type,
            // 'binding' : data.binding,
            project_id: data.project_id,
            price_id: data.price_id,
            project_name: data.project_name,
            event_date: data.event_date,
            express_delivery: data.express_delivery,
            remove_logo: data.remove_logo,
            shipping_method: data.shipping_method,
            shipping_amount: data.shipping_amount,
            shipping_address: data.shipping_address,
            created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
          });
          newCartData.save((err, result) => {
            if (err) {
              return callback(err);
            }
            return callback(null, {
              message: "Cart created successfully.",
              data: result,
            });
          });
        }
      }
    );
  }

  getAllCart(user_id, callback) {
    const alldata = [
      function getCart(cb) {
        CartCollection.aggregate(
          [
            {
              $match: {
                $and: [{ user_id: mongoose.Types.ObjectId(user_id) }],
              },
            },
            {
              $lookup: {
                from: "template_prices",
                as: "price_details",
                let: { price_id: "$price_id" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$_id", "$$price_id"] } } },
                  {
                    $project: {
                      _id: 1,
                      type: 1,
                      pages: 1,
                      quantity: 1,
                      quality: 1,
                      binding: 1,
                      price: 1,
                    },
                  },
                  {
                    $lookup: {
                      from: "pages",
                      as: "pages",
                      let: { page_id: "$pages" },
                      pipeline: [
                        { $match: { $expr: { $eq: ["$_id", "$$page_id"] } } },
                        { $project: { value: 1 } },
                      ],
                    },
                  },
                  {
                    $set: {
                      pages: { $arrayElemAt: ["$pages.value", 0] },
                    },
                  },
                  {
                    $lookup: {
                      from: "quantities",
                      as: "quantity",
                      let: { quantity_id: "$quantity" },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ["$_id", "$$quantity_id"] } },
                        },
                        { $project: { value: 1 } },
                      ],
                    },
                  },
                  {
                    $set: {
                      quantity: { $arrayElemAt: ["$quantity.value", 0] },
                    },
                  },
                  {
                    $lookup: {
                      from: "qualities",
                      as: "quality",
                      let: { quality_id: "$quality" },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ["$_id", "$$quality_id"] } },
                        },
                        { $project: { name: 1 } },
                      ],
                    },
                  },
                  {
                    $set: {
                      quality: { $arrayElemAt: ["$quality.name", 0] },
                    },
                  },
                  {
                    $lookup: {
                      from: "bindings",
                      as: "binding",
                      let: { binding_id: "$binding" },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ["$_id", "$$binding_id"] } },
                        },
                        { $project: { name: 1 } },
                      ],
                    },
                  },
                  {
                    $set: {
                      binding: { $arrayElemAt: ["$binding.name", 0] },
                    },
                  },
                  {
                    $lookup: {
                      from: "types",
                      as: "type",
                      let: { type_id: "$type" },
                      pipeline: [
                        { $match: { $expr: { $eq: ["$_id", "$$type_id"] } } },
                        { $project: { name: 1 } },
                      ],
                    },
                  },
                  {
                    $lookup: {
                      from: "sizes",
                      as: "size",
                      let: { size_id: "$size" },
                      pipeline: [
                        { $match: { $expr: { $eq: ["$_id", "$$size_id"] } } },
                        { $project: { name: 1 } },
                      ],
                    },
                  },
                  {
                    $set: {
                      type: { $arrayElemAt: ["$type.name", 0] },
                    },
                  },
                ],
              },
            },
            { $unwind: "$price_details" },
            {
              $lookup: {
                from: "template_images",
                as: "preview_images",
                let: { template_id: "$template_id" },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ["$template_id", "$$template_id"] },
                    },
                  },
                ],
              },
            },
            {
              $set: {
                preview_images: { $arrayElemAt: ["$preview_images.image", 0] },
              },
            },
            {
              $lookup: {
                from: "templates",
                as: "template",
                let: { template_id: "$template_id" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$_id", "$$template_id"] } } },
                  { $project: { _id: 1, name: 1 } },
                  {
                    $lookup: {
                      from: "template_prices",
                      as: "prices",
                      let: { template_id: "$_id" },
                      pipeline: [
                        {
                          $match: {
                            $expr: { $eq: ["$template_id", "$$template_id"] },
                          },
                        },

                        {
                          $lookup: {
                            from: "pages",
                            as: "pages",
                            let: { page_id: "$pages" },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ["$_id", "$$page_id"] },
                                },
                              },
                            ],
                          },
                        },
                        { $unwind: "$pages" },
                        {
                          $lookup: {
                            from: "quantities",
                            as: "quantity",
                            let: { quantity_id: "$quantity" },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ["$_id", "$$quantity_id"] },
                                },
                              },
                            ],
                          },
                        },
                        { $unwind: "$quantity" },
                        {
                          $lookup: {
                            from: "qualities",
                            as: "quality",
                            let: { quality_id: "$quality" },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ["$_id", "$$quality_id"] },
                                },
                              },
                            ],
                          },
                        },
                        { $unwind: "$quality" },
                        {
                          $lookup: {
                            from: "bindings",
                            as: "binding",
                            let: { binding_id: "$binding" },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ["$_id", "$$binding_id"] },
                                },
                              },
                            ],
                          },
                        },
                        { $unwind: "$binding" },
                        {
                          $lookup: {
                            from: "types",
                            as: "type",
                            let: { type_id: "$type" },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ["$_id", "$$type_id"] },
                                },
                              },
                            ],
                          },
                        },
                        { $unwind: "$type" },
                        {
                          $lookup: {
                            from: "sizes",
                            as: "size",
                            let: { size_id: "$size" },
                            pipeline: [
                              {
                                $match: {
                                  $expr: { $eq: ["$_id", "$$size_id"] },
                                },
                              },
                            ],
                          },
                        },
                        { $unwind: "$size" },
                      ],
                    },
                  },
                ],
              },
            },
            { $unwind: "$template" },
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
                price_id: 1,
                totla_price: 1,
                template: 1,
                preview_images: 1,
                price_details: 1,
                express_delivery: 1,
                remove_logo: 1,
                project_name: 1,
                event_date: 1,
                shipping_method: 1,
                shipping_amount: 1,
                shipping_address: 1,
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
              cb(null, {
                data: result,
              });
            }
          }
        );
      },

      function calculatePrice(payload, cb) {
        for (let i = 0; i < payload.data.length; i++) {
          if (payload.data[i].express_delivery) {
            payload.data[i].price_details.price =
              payload.data[i].price_details.price * 2;
          }

          if (payload.data[i].remove_logo) {
            payload.data[i].price_details.price =
              payload.data[i].price_details.price +
              (payload.data[i].price_details.quantity / 50) * 25;
          }
        }
        cb(null, {
          data: payload.data,
        });
      },
    ];

    async.waterfall(alldata, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "All Cart fetched successfully.",
        data: results.data,
      });
    });
  }

  deleteCartItem(data, callback) {
    CartCollection.deleteOne({ _id: data.id }, (err, result) => {
      if (err) {
        return callback(err);
      }

      if (result) {
        return callback(null, {
          message: "Cart Item deleted successfully.",
        });
      }
    });
  }

  clearCart(user_id, callback) {
    CartCollection.deleteMany({ user_id: user_id }, (err, result) => {
      if (err) {
        return callback(err);
      }

      if (result) {
        return callback(null, {
          message: "All Cart Items deleted successfully.",
        });
      }
    });
  }
}

module.exports = CartModel;
