'use strict';

const async = require('async');
const moment = require('moment');
const momentTimezone = require('moment-timezone');
const mongoose = require('mongoose');
const TaskCollection = require('../../../collections/task');
const TagCollection = require('../../../collections/tag');
const UserCollection = require('../../../collections/user');
const PlanCollection = require('../../../collections/plan');
const SubscriptionCollection = require('../../../collections/subscription');
const LabelCollection = require('../../../collections/label');
const config = require('./../../../config');

class DashboardModel {

    constructor() {

    }

    search(user, data, callback) {
        const tasks = [
            function searchTag(cb) {
                TagCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {tag: {$regex: '.*' + data.search + '.*', $options: "i"}},
                            ]
                        },
                    },
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, {
                        tagResult: result
                    });
                })
            },
            function taskArray(payload, cb) {
                let resultArr = [];
                const taskArray = async () => {
                    for (let i = 0; i < payload.tagResult.length; i++) {
                        let val = payload.tagResult[i]
                        if (val) {
                            await TaskCollection.findOne({
                                _id: mongoose.Types.ObjectId(val.task_id),
                                user_id: mongoose.Types.ObjectId(user.id)
                            }, (err, res) => {
                                if (err) {
                                    return callback(err);
                                }

                                if (res) {
                                    resultArr.push(res._id)
                                }
                            })
                        }
                    }
                }
                taskArray().then(() => {
                    cb(null, {
                        tagResult: resultArr
                    });
                })
            },
            function searchDescription(payload, cb) {
                TaskCollection.aggregate([
                    {
                        $match: {
                            $or: [
                                {
                                    $and: [
                                        {user_id: mongoose.Types.ObjectId(user.id)},
                                        {description: {$regex: '.*' + data.search + '.*', $options: "i"}},
                                    ]
                                },
                                {
                                    $and: [
                                        {_id: {$in: payload.tagResult}}
                                    ]
                                }
                            ]
                        },
                    },
                    {
                        $lookup: {
                            from: "tags",
                            as: "tags",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}}
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "taskfiles",
                            as: "files",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}},
                                {
                                    $project: {
                                        _id: 1,
                                        task_id: 1,
                                        file: 1,
                                        file_url: {$concat: [config.aws.task, "$file"]},
                                    }
                                }
                            ]
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, {
                        result: result
                    });
                })
            },
            function groupByDate(payload, cb) {
                let result
                let compResult
                const groupBy = async () => {
                    result = await payload.result.reduce(function (rv, x) {
                        if (x['is_month'] === false && x['is_completed'] === false) {
                            let taskDate = new Date(x['date']);
                            (rv[(taskDate.getFullYear() + '-' + ("0" + (taskDate.getMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2))] = rv[(taskDate.getFullYear() + '-' + ("0" + (taskDate.getMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2))] || []).push(x);
                        }
                        if (x['is_month'] === true && x['is_completed'] === false) {
                            (rv[moment(x['month']).format('MMMM')] = rv[moment(x['month']).format('MMMM')] || []).push(x);
                        }
                        return rv;
                    }, {});
                    compResult = await payload.result.reduce(function (rv, x) {
                        if (x['is_completed'] === true) {
                            (rv['Finished Tasks'] = rv['Finished Tasks'] || []).push(x);
                        }
                        return rv;
                    }, {});
                }
                groupBy().then(() => {
                    cb(null, {result: result, compResult: compResult, count: payload.result.length})
                })
            },
            function groupFormat(payload, cb) {
                let resultArr = [];
                let completed = [];

                const groupBy = async () => {
                    for (let key in payload.result) {
                        let val = payload.result[key]
                        await resultArr.push({
                            title: key,
                            is_date: (moment(key, 'YYYY-MM-DD').isValid()),
                            data: val
                        })
                    }
                    for (let key in payload.compResult) {
                        let val = payload.compResult[key]
                        await completed.push({
                            title: key,
                            is_date: false,
                            data: val
                        })
                    }
                }
                groupBy().then(() => {
                    cb(null, {result: resultArr, completed: completed})
                })
            },

            function sorting(payload, cb) {
                let dateSort = payload.result.sort(function (a, b) {
                    if (a.is_date && b.is_date) {
                        if (a.title > b.title) return 1;
                        return -1;
                    } else {
                        if (a.title > b.title) return 1;
                        return -1;
                    }
                });

                for (let key in payload.completed) {
                    dateSort.push({
                        title: payload.completed[key].title,
                        is_date: payload.completed[key].is_date,
                        data: payload.completed[key].data
                    })
                }
                cb(null, dateSort);
            }
        ];

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Result fetched successfully.',
                'data': results,
            });
        });
    }

    list(user, callback) {
        let timezone = 'America/New_York';
        if (user.timezone) {
            timezone = user.timezone
        }
        let toDateWithTimeZone = new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
        let toDateYMD = toDateWithTimeZone.getFullYear() + '-' + ("0" + (toDateWithTimeZone.getMonth() + 1)).slice(-2) + '-' + ("0" + (toDateWithTimeZone.getDate())).slice(-2);

        let toDateWithTimeZoneGt = new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
        let oldDate = toDateWithTimeZoneGt;
        oldDate.setDate(oldDate.getUTCDate() - 1);

        let toDateWithTimeZoneCurr = new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
        let todayDate = toDateWithTimeZoneCurr;
        todayDate.setDate(todayDate.getUTCDate());

        const tasks = [
            function getUser(cb) {
                UserCollection.findOne({'email': user.email.toLowerCase()}, (err, user) => {
                    if (err) {
                        callback(err);
                    }

                    if (user) {
                        cb(null, {user: user});
                    } else {
                        return callback({'field': 'email', 'message': 'Email is not registered'}, null);
                    }
                })
            },

            function getFreePlan(payload, cb) {
                PlanCollection.findOne({identifier: 'trial-30'}, (err, result) => {
                    if (err) {
                        return callback(err);
                    }

                    if (result) {
                        cb(null, {
                            user: payload.user,
                            trial: result
                        });
                    } else {
                        let plan = new PlanCollection({
                            title: 'Trial 30 days',
                            identifier: 'trial-30',
                            created_at: moment().format('YYYY-MM-DD HH:mm:ss')
                        });
                        plan.save((err, planResult) => {
                            if (err) {
                                return callback(err);
                            }
                            cb(null, {
                                user: payload.user,
                                trial: planResult
                            });
                        })
                    }
                })
            },

            function checkSubscription(payload, cb) {
                SubscriptionCollection.find({user_id: mongoose.Types.ObjectId(payload.user._id)}, (err, subRes) => {
                    if (err) {
                        callback(err);
                    }

                    if (subRes && subRes.length) {
                        cb(null, {
                            user: payload.user,
                            trial: payload.trial,
                            subscription: subRes
                        })
                    } else {
                        let future = toDateWithTimeZone;
                        toDateWithTimeZone.setDate(future.getDate() + 30);
                        let subscription = new SubscriptionCollection({
                            user_id: mongoose.Types.ObjectId(payload.user._id),
                            plan_identifier: payload.trial.identifier,
                            expiry_date: future,
                            status: 'active',
                            created_at: moment().format('YYYY-MM-DD HH:mm:ss')
                        });
                        subscription.save((err, planResult) => {
                            if (err) {
                                return callback(err);
                            }
                            cb(null, {
                                user: payload.user,
                                trial: payload.trial,
                                subscription: planResult
                            })
                        })
                    }
                })
            },

            function updateUserSubscription(payload, cb) {
                SubscriptionCollection.findOne({
                    user_id: mongoose.Types.ObjectId(payload.user._id),
                    status: 'active'
                }, (err, subRes) => {
                    if (err) {
                        callback(err);
                    }

                    if (subRes && toDateWithTimeZone > subRes.expiry_date) {
                        let subscription = {
                            status: 'inactive'
                        };
                        SubscriptionCollection.updateMany({'user_id': mongoose.Types.ObjectId(user.id)}, subscription, (err, res) => {
                            if (err) {
                                callback(err);
                            }
                            cb(null, {
                                user: payload.user,
                                trial: payload.trial,
                                subscription: payload.subscription
                            })
                        })
                    } else {
                        cb(null, {
                            user: payload.user,
                            trial: payload.trial,
                            subscription: payload.subscription
                        })
                    }
                })
            },

            function checkUserSubscription(payload, cb) {
                SubscriptionCollection.findOne({
                    user_id: mongoose.Types.ObjectId(payload.user._id),
                    status: 'active'
                }, (err, subRes) => {
                    if (err) {
                        callback(err);
                    }

                    if (subRes) {
                        let expiry_date = moment(subRes.expiry_date);
                        cb(null, {
                            user: payload.user,
                            subscription: {
                                is_subscribed: true,
                                expiry_date: moment(subRes.expiry_date).format('YYYY-MM-DD'),
                                days_left: expiry_date.diff(moment(), 'days'),
                                plan_title: ''
                            },
                            subscription_detail: subRes
                        })
                    } else {
                        cb(null, {
                            user: payload.user,
                            subscription: {
                                is_subscribed: false,
                                expiry_date: null,
                                days_left: 0,
                                plan_title: ''
                            },
                            subscription_detail: ''
                        })
                    }
                })
            },

            function getSubscribedPlan(payload, cb) {
                if (payload.subscription_detail) {
                    PlanCollection.findOne({identifier: payload.subscription_detail.plan_identifier}, (err, planRes) => {
                        if (err) {
                            callback(err);
                        }

                        if (planRes) {
                            payload.subscription.plan_title = planRes.title;
                        }
                        cb(null, {
                            user: payload.user,
                            subscription: payload.subscription
                        })
                    })
                } else {
                    cb(null, {
                        user: payload.user,
                        subscription: payload.subscription
                    })
                }
            },

            function getOldDayTask(payload, cb) {
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user.id)},
                                {is_month: false},
                                {is_completed: false},
                                {date: {$lt: oldDate}}
                            ]
                        }
                    },
                    {
                        $project: {
                            _id: 1,
                            order: 1,
                            date: 1,
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    console.log(result)
                    cb(null, {oldTask: result, subscription: payload.subscription});
                });
            },
            function getTodayTaskCount(payload, cb) {
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user.id)},
                                {is_month: false},
                                {date: {$lt: todayDate, $gt: oldDate}}
                            ]
                        }
                    },
                    {
                        $project: {
                            _id: 1,
                            order: 1,
                            date: 1,
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, {
                        count: result.length,
                        oldTask: payload.oldTask,
                        subscription: payload.subscription
                    });
                });
            },
            function updateOldTask(payload, cb) {
                if (payload.oldTask && payload.oldTask.length > 0) {
                    let count = payload.count;
                    payload.oldTask.forEach(val => {
                        let task = {
                            order: count + 1,
                            is_old: true,
                            date: toDateYMD,
                            updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        TaskCollection.updateOne({'_id': mongoose.Types.ObjectId(val._id)}, task, (err, res) => {
                            if (err) {
                                callback(err);
                            }
                            console.log(res);
                        });
                        count++
                    })
                }
                cb(null, {oldTask: payload.oldTask, subscription: payload.subscription});
            },
            function getOldMonthTask(payload, cb) {
                let month = moment().add(1, 'months').format('YYYY-MM');
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user.id)},
                                {is_month: true},
                                {month: {$lt: month}}
                            ]
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, {
                        oldTask: payload.oldTask,
                        oldTaskMonth: result,
                        subscription: payload.subscription
                    });
                });
            },
            function getNextMonthTaskCount(payload, cb) {
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user.id)},
                                {is_month: false},
                                {date: {$lt: todayDate, $gt: oldDate}}
                            ]
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, {
                        oldTask: payload.oldTask,
                        oldTaskMonth: payload.oldTaskMonth,
                        countMonth: result.length,
                        subscription: payload.subscription
                    });
                });
            },
            function updateOldTaskMonths(payload, cb) {
                if (payload.oldTaskMonth && payload.oldTaskMonth.length > 0) {
                    let count = payload.countMonth;
                    payload.oldTaskMonth.forEach(val => {
                        let task = {
                            order: count + 1,
                            is_old: true,
                            is_month: false,
                            date: toDateYMD,
                            updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        TaskCollection.updateOne({'_id': mongoose.Types.ObjectId(val._id)}, task, (err, res) => {
                            if (err) {
                                callback(err);
                            }
                            console.log(res);
                        });
                        count++
                    })
                }
                cb(null, {
                    oldTask: payload.oldTask,
                    oldTaskMonth: payload.oldTaskMonth,
                    subscription: payload.subscription
                });
            },
            function getDays(payload, cb) {
                const nextThirtyDays = [];
                for (let i = 0; i < 32; i++) {
                    const days = momentTimezone().tz(timezone).add(i, 'days');
                    nextThirtyDays.push({
                        dayName: days.format('dddd').substring(0, 2),
                        date: days.format('DD/MM'),
                        count: 0,
                        label: '',
                        countColorBG: (i === 0) ? 'success' : 'warning',
                        id: days.format('YYYY-MM-DD')
                    })
                }
                cb(null, {
                    days: {title: 'Days', data: nextThirtyDays},
                    subscription: payload.subscription
                })
            },

            function getMonths(payload, cb) {
                const nextTwelveMonths = [];
                for (let i = 1; i < 13; i++) {
                    const month = moment().add(i, 'months');
                    nextTwelveMonths.push({
                        date: month.format('MM'),
                        dayName: month.format('MMMM'),
                        count: 0,
                        label: '',
                        countColorBG: 'warning',
                        id: month.format('YYYY-MM')
                    })
                }

                cb(null, {
                    days: payload.days,
                    months: {title: 'Months', data: nextTwelveMonths},
                    subscription: payload.subscription
                })
            },

            function getCountByDay(payload, cb) {
                let temVal = []
                const getCount = async () => {
                    for (let i = 0; i < payload.days.data.length; i++) {
                        let val = payload.days.data[i]
                        let date = val.date.split("/");
                        let year = val.id.split("-");
                        let not_completed_count = 0;
                        await TaskCollection.find({
                            user_id: mongoose.Types.ObjectId(user.id),
                            date: moment(year[0] + '-' + date[1] + '-' + date[0]).format('YYYY-MM-DD'),
                            is_completed: false,
                            is_month: false
                        }, (err, result) => {
                            if (err) {
                                console.log(err);
                            }
                            if (result) {
                                val.count = result.length;
                                if (result.length > 0) {
                                    if (i === 0) {
                                        val.countColorBG = 'danger'
                                    }
                                    not_completed_count = result.length
                                }
                            }
                        })

                        if (i === 0) {
                            await TaskCollection.find({
                                user_id: mongoose.Types.ObjectId(user.id),
                                date: moment(year[0] + '-' + date[1] + '-' + date[0]).format('YYYY-MM-DD'),
                                is_completed: true,
                                is_month: false
                            }, (err, result) => {
                                if (err) {
                                    console.log(err);
                                }
                                if (result) {
                                    if (not_completed_count === 0 && result.length > 0) {
                                        val.countColorBG = 'success'
                                    }
                                }
                            })
                        }

                        await LabelCollection.findOne({
                            user_id: mongoose.Types.ObjectId(user.id),
                            date: moment(year[0] + '-' + date[1] + '-' + date[0]).format('YYYY-MM-DD'),
                        }, (err, result) => {
                            if (err) {
                                console.log(err);
                            }
                            if (result) {
                                val.label = result.label;
                            }
                        })

                        await temVal.push(val)
                    }
                }
                getCount().then(() => {
                    payload.days.data = temVal
                    cb(null, {
                        days: payload.days,
                        months: payload.months,
                        subscription: payload.subscription
                    })
                })
            },

            function getCountByMonth(payload, cb) {
                let temVal = []
                const getCount = async () => {
                    for (let i = 0; i < payload.months.data.length; i++) {
                        let val = payload.months.data[i]
                        let date = val.date;
                        let year = val.id.split("-");
                        let not_completed_count = 0;
                        await TaskCollection.find({
                            user_id: mongoose.Types.ObjectId(user.id),
                            month: year[0] + '-' + date,
                            is_month: true,
                            is_completed: false
                        }, (err, result) => {
                            if (err) {
                                console.log(err);
                            }
                            if (result) {
                                val.count = result.length;
                                if (result.length > 0) {
                                    not_completed_count = result.length
                                }
                            }
                        })

                        await LabelCollection.findOne({
                            user_id: mongoose.Types.ObjectId(user.id),
                            month: year[0] + '-' + date,
                            is_month: true,
                        }, (err, result) => {
                            if (err) {
                                console.log(err);
                            }
                            if (result) {
                                val.label = result.label;
                            }
                        })

                        await temVal.push(val)
                    }
                }
                getCount().then(() => {
                    payload.months.data = temVal
                    cb(null, {
                        days: payload.days,
                        months: payload.months,
                        subscription: payload.subscription
                    })
                })
            }
        ];

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            let resultsArray = [];
            resultsArray.push(results.days);
            resultsArray.push(results.months);
            return callback(false, {
                'message': 'List fetched successfully.',
                'data': resultsArray,
                subscription: results.subscription
            });
        });
    }
}

module.exports = DashboardModel;
