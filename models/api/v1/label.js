'use strict';

const async = require('async');
const moment = require('moment');
const mongoose = require('mongoose');
const LabelCollection = require('../../../collections/label');

class LabelModel {

    constructor() {

    }

    addLabel(user_id, data, callback) {
        const tasks = [
            function addLabel(cb) {
                let condition = ''
                if (data.is_month.toString() === 'true' && data.month) {
                    condition = {month: data.month}
                    data.date = undefined
                } else {
                    condition = {date: new Date(data.date)}
                }
                LabelCollection.findOneAndUpdate(condition, {
                    'user_id': mongoose.Types.ObjectId(user_id),
                    'label': data.label,
                    'is_month': data.is_month,
                    'month': data.month,
                    'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                }, {
                    upsert: true,
                    new: true
                }, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    result.__v = undefined;
                    cb(null, result);
                })
            }
        ];

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Label added successfully.',
                'data': results,
            });
        });
    }
}

module.exports = LabelModel;
