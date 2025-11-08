'use strict';

const async = require('async');
const schedule = require('node-schedule');
const moment = require('moment');
const mongoose = require('mongoose');
const SubscriptionCollection = require('./../collections/subscription');
const iap = require('in-app-purchase');
const Verifier = require('google-play-billing-validator');
const fs = require('fs');

let rule = new schedule.RecurrenceRule();
// rule.minute = new schedule.Range(0, 59, 1);
rule.dayOfWeek = [0, new schedule.Range(0, 6)];
rule.hour = 12;
rule.minute = 0;
rule.second = 0;

schedule.scheduleJob(rule, function () {
    console.log('cron job start.');
    const tasks = [
        function getGoogleData(cb) {
            fs.readFile("./google-service.json", 'utf8', (err, content) => {
                if (err) {
                    console.log(err);
                }

                let google = JSON.parse(content);
                cb(null, {
                    google: google
                });
            });
        },

        function getGooglePublic(payload, cb) {
            fs.readFile("./public-key", 'utf8', (err, content) => {
                if (err) {
                    console.log(err);
                }

                cb(null, {
                    google: payload.google,
                    public_key: content
                });
            });
        },

        function getSubscription(payload, cb) {
            SubscriptionCollection.find({
                status: 'active',
                expiry_date: {$gt: moment().add(-1, 'days'), $lt: moment()}
            }, (err, subRes) => {
                if (err) {
                    console.log(err);
                }

                if (subRes) {
                    cb(null, {
                        google: payload.google,
                        public_key: payload.public_key,
                        subscription: subRes
                    })
                } else {
                    console.log({message: 'Subscription not found.'});
                }
            })
        },

        function validate(payload, cb) {
            if (payload.subscription && payload.subscription.length) {
                console.log('payload.subscription', payload.subscription);
                let resultArr = [];
                const taskArray = async () => {
                    for (let i = 0; i < payload.subscription.length; i++) {
                        let val = payload.subscription[i];
                        if (val) {
                            if (val.platform && val.platform === 'android') {
                                const receiptData = val.receipt;
                                
                                const dataAndroid = JSON.parse(receiptData.dataAndroid);
                                const options = {
                                    "email": payload.google.client_email,
                                    "key": payload.google.private_key,
                                };
                                const verifier = new Verifier(options);
                                let receipt = {
                                    packageName: dataAndroid.packageName,
                                    productId: dataAndroid.productId,
                                    purchaseToken: dataAndroid.purchaseToken
                                };
                                let promiseData = verifier.verifySub(receipt);
                                promiseData.then(function (response) {
                                    const payload = parseInt(response.payload.expiryTimeMillis);
                                    const expiryTime = moment.utc(payload).format('YYYY-MM-DD');
                                    const currentTime = moment.utc().format('YYYY-MM-DD');
                                    if (currentTime > expiryTime) {
                                        SubscriptionCollection.updateOne({_id: mongoose.Types.ObjectId(val._id)}, {status: 'inactive'}, (err, res) => {
                                            if (res) {
                                                console.log(res)
                                            }
                                        })
                                    } else {
                                        SubscriptionCollection.updateOne({_id: mongoose.Types.ObjectId(val._id)}, {expiry_date: moment.utc(expiryTime, "YYYY-MM-DD").add(1, 'days')}, (err, res) => {
                                            if (res) {
                                                console.log(res)
                                            }
                                        })
                                    }
                                }).catch(function (error) {
                                    if (error) {
                                        console.log(error);
                                    }
                                })
                            } else if (val.platform && val.platform === 'ios') {
                                const receipt = val.receipt;
                                await iap.config({
                                    verbose: false,
                                    applePassword: 'c5af1dfce37448e2a6bb65cd01e8be4c'
                                });
                                await iap.setup(function (error) {
                                    iap.validate(iap.APPLE, receipt.transactionReceipt, function (error, response) {
                                        if (error) {
                                            console.log(error);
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
                                            is_expired = true
                                        }
                                        if (is_validated) {
                                            console.log(purchaseData[0].expiresDate)
                                            if (is_canceled || is_expired) {
                                                SubscriptionCollection.updateOne({_id: mongoose.Types.ObjectId(val._id)}, {status: 'inactive'}, (err, res) => {
                                                    if (res) {
                                                        console.log(res)
                                                    }
                                                })
                                            } else {
                                                let date = moment(purchaseData[0].expiresDate).format('YYYY-MM-DD');
                                                SubscriptionCollection.updateOne({_id: mongoose.Types.ObjectId(val._id)}, {expiry_date: date}, (err, res) => {
                                                    if (res) {
                                                        console.log(res)
                                                    }
                                                })
                                            }
                                        }
                                    });
                                });
                            }
                        }
                    }
                };
                taskArray().then(() => {
                    cb(null, {
                        tagResult: resultArr
                    });
                })
            }
        },
    ];

    async.waterfall(tasks, (err, results) => {
        if (err) {
            console.log(err);
        }

        console.log({
            'message': 'Subscription validated successfully.',
            'data': results,
        });
    });
});


