'use strict';
const ShippingMethodCollection = require('../../../collections/shipping_method');
const mongoose = require('mongoose');
const moment = require('moment');

class ShippingMethodModel {

    constructor() {

    }

    createShippingMethod(data, callback) {
        let newShippingMethodData = new ShippingMethodCollection({
            'name': data.name,
            'delivery_time': data.delivery_time,
            'fee': data.fee,           
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newShippingMethodData.save((err, result) => {
            if (err) {
               return callback(err);
            }
               return callback(null, {
                    message: 'Shipping Method created successfully.',
                    data: result
                });
           
          
        });
    }

    getAllShippingMethod(user, callback) {
       
        ShippingMethodCollection.aggregate([
               
                {
                    $project:
                        { _id: 1, name: 1, delivery_time: 1, fee: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Shipping Methods fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getShippingMethod(id, callback) {

        ShippingMethodCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $project:
                { _id: 1, name: 1, delivery_time: 1, fee: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Shipping Method fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateShippingMethod(data, callback) {
        let shippingMethodUpdate = {
            'name': data.name,
            'delivery_time': data.delivery_time,
            'fee': data.fee,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        ShippingMethodCollection.findByIdAndUpdate({ "_id": data.id },shippingMethodUpdate, (err, result) => {
            if (err) {
               return callback(err);
            }

           if(result) {
            ShippingMethodCollection.findOne({ _id: data.id }, (err, shippingMethodResult) => {
                if (err) {
                   return callback(err);
                }
               return callback(null, {
                    message: 'Shipping Method updated successfully.',
                    data: shippingMethodResult
                });
            });
           }
        });
    }

  

    deleteShippingMethod(data, callback) {
        ShippingMethodCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Shipping Method deleted successfully.'
                });
            }
        })
    }

    
}

module.exports = ShippingMethodModel;
