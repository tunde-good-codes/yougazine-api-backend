"use strict";

const async = require("async");
const moment = require("moment");
const mongoose = require("mongoose");
const PlanCollection = require("../../../collections/plan");
const UserCollection = require("../../../collections/user");
const SubscriptionCollection = require("../../../collections/subscription");
const iap = require("in-app-purchase");
const Verifier = require("google-play-billing-validator");
const fs = require("fs");

class PlanModel {
  constructor() {}

  planUpdate(id, data, callback) {
    const tasks = [
      function updatePlan(cb) {
        let plan = {
          title: data.title,
          identifier: data.identifier,
          updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
        };

        PlanCollection.updateOne(
          { _id: mongoose.Types.ObjectId(id) },
          plan,
          (err, res) => {
            if (err) {
              callback(err);
            }

            return cb(null, res);
          }
        );
      },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Plan updated successfully.",
        data: {},
      });
    });
  }

  planAdd(user, data, callback) {
    const tasks = [
      function addPlan(cb) {
        let plan = new PlanCollection({
          title: data.title,
          identifier: data.identifier,
          created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
        });
        plan.save((err, planResult) => {
          if (err) {
            return callback(err);
          }
          cb(null, planResult);
        });
      },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Plan added successfully.",
        data: results,
      });
    });
  }

  planGet(id, data, callback) {
    const tasks = [
      function getPlan(cb) {
        PlanCollection.findOne(
          { _id: mongoose.Types.ObjectId(id) },
          (err, result) => {
            if (err) {
              return callback(err);
            }

            cb(null, result);
          }
        );
      },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Plan fetched successfully.",
        data: results,
      });
    });
  }

  planList(user_i, callback) {
    const tasks = [
      function getTrialPlan(cb) {
        PlanCollection.findOne({ identifier: "trial-30" }, (err, result) => {
          if (err) {
            return callback(err);
          }

          cb(null, { trial: result });
        });
      },

      function addTrialPlan(payload, cb) {
        if (payload.trial) {
          cb(null, {
            trial: payload.trial,
          });
        } else {
          let plan = new PlanCollection({
            title: "Trial 30 days",
            identifier: "trial-30",
            created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
          });
          plan.save((err, planResult) => {
            if (err) {
              return callback(err);
            }
            cb(null, {
              trial: payload.trial,
            });
          });
        }
      },

      function getPlan(payload, cb) {
        PlanCollection.find({}, (err, result) => {
          if (err) {
            return callback(err);
          }

          cb(null, result);
        });
      },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Plan fetched successfully.",
        data: results,
      });
    });
  }

  planDelete(id, callback) {
    const tasks = [
      function deletePlan(cb) {
        PlanCollection.deleteOne(
          { _id: mongoose.Types.ObjectId(id) },
          (err, remove) => {
            if (err) {
              return callback(err);
            }

            cb(null, remove);
          }
        );
      },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Plan deleted successfully.",
        data: {},
      });
    });
  }

  validateReceipt(user, data, callback) {
    const tasks = [
      function getGoogleData(cb) {
        fs.readFile("./google-service.json", "utf8", (err, content) => {
          if (err) {
            return callback(err);
          }

          let google = JSON.parse(content);
          cb(null, {
            google: google,
          });
        });
      },

      function getGooglePublic(payload, cb) {
        fs.readFile("./public-key", "utf8", (err, content) => {
          if (err) {
            return callback(err);
          }

          cb(null, {
            google: payload.google,
            public_key: content,
          });
        });
      },

      function getSubscription(payload, cb) {
        SubscriptionCollection.findOne(
          {
            user_id: mongoose.Types.ObjectId(user.id),
            status: "active",
          },
          (err, subRes) => {
            if (err) {
              callback(err);
            }

            if (subRes) {
              cb(null, {
                google: payload.google,
                public_key: payload.public_key,
                subscription: subRes,
              });
            } else {
              return callback({ message: "Subscription not found." });
            }
          }
        );
      },

      function validate(payload, cb) {
        if (
          payload.subscription.platform &&
          payload.subscription.platform === "android"
        ) {
          const receiptData = payload.subscription.receipt;

          const dataAndroid = JSON.parse(receiptData.dataAndroid);
          const options = {
            email: payload.google.client_email,
            key: payload.google.private_key,
          };
          const verifier = new Verifier(options);
          let receipt = {
            packageName: dataAndroid.packageName,
            productId: dataAndroid.productId,
            purchaseToken: dataAndroid.purchaseToken,
          };
          let promiseData = verifier.verifySub(receipt);
          let is_validated = false;
          let is_canceled = false;
          let is_expired = false;
          promiseData
            .then(function (response) {
              const payload = parseInt(response.payload.expiryTimeMillis);
              const expiryTime = moment.utc(payload).format("YYYY-MM-DD");
              const currentTime = moment.utc().format("YYYY-MM-DD");
              is_validated = true;
              if (currentTime > expiryTime) {
                is_expired = true;
              }
              cb(null, {
                google: {
                  response: response,
                  is_validated: is_validated,
                  is_canceled: is_canceled,
                  is_expired: is_expired,
                  expiry_time: expiryTime,
                  subscription: payload.subscription,
                },
              });
            })
            .catch(function (error) {
              if (error) {
                return callback(error);
              }
            });
        } else if (
          payload.subscription.platform &&
          payload.subscription.platform === "ios"
        ) {
          const receipt = JSON.parse(payload.subscription.receipt);
          iap.config({
            verbose: false,
            applePassword: "c5af1dfce37448e2a6bb65cd01e8be4c",
          });
          iap.setup(function (error) {
            iap.validate(
              iap.APPLE,
              receipt.transactionReceipt,
              function (error, response) {
                if (error) {
                  return callback(error);
                }
                const purchaseData = iap.getPurchaseData(response);
                let is_validated = false;
                let is_canceled = false;
                let is_expired = false;
                if (iap.isValidated(response)) {
                  is_validated = true;
                }
                if (iap.isCanceled(purchaseData[0])) {
                  is_canceled = true;
                }
                if (iap.isExpired(purchaseData[0])) {
                  is_expired = true;
                }
                cb(null, {
                  ios: {
                    purchase: purchaseData,
                    is_validated: is_validated,
                    is_canceled: is_canceled,
                    is_expired: is_expired,
                    purchase_time: moment(response.purchaseDate),
                    subscription: payload.subscription,
                  },
                });
              }
            );
          });
        } else {
          return callback({ message: "Platform not configured." });
        }
      },

      // function addSubscription(payload, cb) {
      //     let status = {status: 'active'};
      //     if (payload.subscription.platform && payload.subscription.platform === 'android') {
      //         if (payload.google.is_expired || payload.google.is_canceled) {
      //             status = {status: 'inactive', expiry_date: payload.google.expiry_time}
      //         }
      //     }
      //     if (payload.subscription.platform && payload.subscription.platform === 'ios') {
      //         if (payload.ios.is_expired || payload.ios.is_canceled) {
      //             status = {status: 'inactive'}
      //         }
      //     }
      //     SubscriptionCollection.updateOne({_id: mongoose.Types.ObjectId(payload.subscription._id)}, status, (err, res) => {
      //         if (err) {
      //             callback(err);
      //         }
      //
      //         if (payload.subscription.platform && payload.subscription.platform === 'android') {
      //             cb(null, payload.google);
      //         }
      //         if (payload.subscription.platform && payload.subscription.platform === 'ios') {
      //             cb(null, payload.ios);
      //         }
      //     });

      // },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Subscription validated successfully.",
        data: results,
      });
    });
  }

  addSubscription(user, data, callback) {
    const tasks = [
      function getGoogleData(cb) {
        fs.readFile("./google-service.json", "utf8", (err, content) => {
          if (err) {
            return callback(err);
          }

          let google = JSON.parse(content);
          cb(null, {
            google: google,
          });
        });
      },

      function getGooglePublic(payload, cb) {
        fs.readFile("./public-key", "utf8", (err, content) => {
          if (err) {
            return callback(err);
          }

          cb(null, {
            google: payload.google,
            public_key: content,
          });
        });
      },

      function validate(payload, cb) {
        if (data.platform && data.platform === "android") {
          const receiptData = JSON.parse(data.receipt);
          const dataAndroid = JSON.parse(receiptData.dataAndroid);
          const options = {
            email: payload.google.client_email,
            key: payload.google.private_key,
          };
          const verifier = new Verifier(options);
          let receipt = {
            packageName: dataAndroid.packageName,
            productId: dataAndroid.productId,
            purchaseToken: dataAndroid.purchaseToken,
          };
          let promiseData = verifier.verifySub(receipt);
          let is_validated = false;
          let is_canceled = false;
          let is_expired = false;
          promiseData
            .then(function (response) {
              const payload = parseInt(response.payload.expiryTimeMillis);
              const expiryTime = moment.utc(payload).format("YYYY-MM-DD");
              const currentTime = moment.utc().format("YYYY-MM-DD");
              if (currentTime > expiryTime) {
                is_expired = true;
              }
              cb(null, {
                google: {
                  response: response,
                  is_validated: is_validated,
                  is_canceled: is_canceled,
                  is_expired: is_expired,
                  purchase_time: expiryTime,
                },
              });
            })
            .catch(function (error) {
              if (error) {
                return callback(error);
              }
            });
        } else if (data.platform && data.platform === "ios") {
          const receipt = JSON.parse(data.receipt);
          iap.config({
            verbose: false,
            applePassword: "c5af1dfce37448e2a6bb65cd01e8be4c",
          });
          iap.setup(function (error) {
            iap.validate(
              iap.APPLE,
              receipt.transactionReceipt,
              function (error, response) {
                if (error) {
                  return callback(error);
                }
                const purchaseData = iap.getPurchaseData(response);
                let is_validated = false;
                let is_canceled = false;
                let is_expired = false;
                if (iap.isValidated(response)) {
                  is_validated = true;
                }
                if (iap.isCanceled(purchaseData[0])) {
                  is_canceled = true;
                }
                if (iap.isExpired(purchaseData[0])) {
                  is_expired = true;
                }
                cb(null, {
                  ios: {
                    purchase: purchaseData,
                    is_validated: is_validated,
                    is_canceled: is_canceled,
                    is_expired: is_expired,
                    purchase_time: moment(response.purchaseDate),
                  },
                });
              }
            );
          });
        } else {
          return callback({ message: "Platform not configured." });
        }
      },
      function updateOldSubscription(payload, cb) {
        let subscription = {
          status: "inactive",
        };
        SubscriptionCollection.updateMany(
          { user_id: mongoose.Types.ObjectId(user.id) },
          subscription,
          (err, res) => {
            if (err) {
              callback(err);
            }
            if (data.platform && data.platform === "android") {
              cb(null, {
                old_plan: true,
                google: payload.google,
              });
            }
            if (data.platform && data.platform === "ios") {
              cb(null, {
                old_plan: true,
                ios: payload.ios,
              });
            }
          }
        );
      },
      function addSubscription(payload, cb) {
        let status = "active";
        if (data.platform && data.platform === "android") {
          if (payload.google.is_expired || payload.google.is_canceled) {
            status = "inactive";
          }
        }
        if (data.platform && data.platform === "ios") {
          if (payload.ios.is_expired || payload.ios.is_canceled) {
            status = "inactive";
          }
        }
        let subscription = new SubscriptionCollection({
          user_id: mongoose.Types.ObjectId(user.id),
          plan_identifier: data.plan_identifier,
          receipt: JSON.parse(data.receipt),
          platform: data.platform,
          expiry_date: moment
            .utc(data.expiry_date, "YYYY-MM-DD")
            .add(1, "days"),
          status: status,
          created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
        });
        subscription.save((err, planResult) => {
          if (err) {
            return callback(err);
          }
          cb(null, { planResult: planResult });
        });
      },

      function get_user(payload, cb) {
        UserCollection.findOne(
          { _id: mongoose.Types.ObjectId(user.id) },
          (err, result) => {
            if (err) {
              callback(err);
            }

            if (result) {
              result.__v = undefined;
              cb(null, {
                user: {
                  _id: result._id,
                  first_name: result.first_name,
                  last_name: result.last_name,
                  email: result.email,
                  mobile_no: result.mobile_no,
                },
                planResult: payload.planResult,
              });
            }
          }
        );
      },

      function get_plan(payload, cb) {
        PlanCollection.findOne(
          { identifier: data.plan_identifier },
          (err, result) => {
            if (err) {
              callback(err);
            }

            let expiry_date = moment(data.expiry_date);
            if (result) {
              result.__v = undefined;
              cb(null, {
                user: payload.user,
                plan: result,
                is_subscribed: payload.planResult.status === "active",
                expiry_date: moment(data.expiry_date).format("YYYY-MM-DD"),
                days_left: expiry_date.diff(moment(), "days"),
                plan_title: result.title,
              });
            } else {
              cb(null, {
                user: payload.user,
                plan: {},
                is_subscribed: payload.planResult.status === "active",
                expiry_date: moment(data.expiry_date).format("YYYY-MM-DD"),
                days_left: expiry_date.diff(moment(), "days"),
                plan_title: "",
              });
            }
          }
        );
      },
    ];

    async.waterfall(tasks, (err, results) => {
      if (err) {
        return callback(err);
      }

      return callback(false, {
        message: "Subscription added successfully.",
        data: results,
      });
    });
  }
}

module.exports = PlanModel;
