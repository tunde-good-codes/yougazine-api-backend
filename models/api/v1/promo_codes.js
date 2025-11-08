'use strict';
const PromoCodeCollection = require('../../../collections/promo_codes');
const mongoose = require('mongoose');
const moment = require('moment');

class PromoCodeModel {

    constructor() {

    }

    createPromoCode(data, callback) {
        let newPromoCodeData = new PromoCodeCollection({
            'promo_code': data.promo_code,
            'category_id': data.category_id,
            'type': data.type,
            'minimum_cart_amount': data.minimum_cart_amount,
            'percentage': data.percentage,
            'discount_amount': data.discount_amount,
            'maximum_discount_amount': data.maximum_discount_amount,            
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newPromoCodeData.save((err, result) => {
            if (err) {
               return callback(err);
            }
               return callback(null, {
                    message: 'Promo Code created successfully.',
                    data: result
                });
           
          
        });
    }

    getAllPromoCode(user, callback) {
       
        PromoCodeCollection.aggregate([
               
                {
                    $project:
                        { _id: 1, promo_code: 1, type: 1, minimum_cart_amount: 1, percentage: 1, discount_amount: 1, maximum_discount_amount: 1, created_at: 1, updated_at: 1, category_id: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Promo Codes fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getPromoCode(id, callback) {

        PromoCodeCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $project:
                { _id: 1, promo_code: 1, type: 1, minimum_cart_amount: 1, percentage: 1, discount_amount: 1, maximum_discount_amount: 1, created_at: 1, updated_at: 1, category_id: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Promo Code fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updatePromoCode(data, callback) {
        let promoCodeUpdate = {
            'promo_code': data.promo_code,
            'category_id': data.category_id,
            'type': data.type,
            'minimum_cart_amount': data.minimum_cart_amount,
            'percentage': data.percentage,
            'discount_amount': data.discount_amount,
            'maximum_discount_amount': data.maximum_discount_amount,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        PromoCodeCollection.findByIdAndUpdate({ "_id": data.id },promoCodeUpdate, (err, result) => {
            if (err) {
               return callback(err);
            }

           if(result) {
            PromoCodeCollection.findOne({ _id: data.id }, (err, promoCodeResult) => {
                if (err) {
                   return callback(err);
                }
               return callback(null, {
                    message: 'Promo Code updated successfully.',
                    data: promoCodeResult
                });
            });
           }
        });
    }

  

    deletePromoCode(data, callback) {
        PromoCodeCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Promo Code deleted successfully.'
                });
            }
        })
    }

    
}

module.exports = PromoCodeModel;
