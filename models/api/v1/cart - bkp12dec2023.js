'use strict';
const CartCollection = require('../../../collections/cart');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class CartModel {

    constructor() {
        this.upload = new UploadModel();
    }

    createCart(user_id,data, callback) {
       
        CartCollection.findOne({ template_id: data.template_id, user_id : user_id }, (err, cartResult) => {
            if (err) {
              return  callback(err);
            }
            if(cartResult) {
                return callback(null, {
                    message: 'Already added to Cart.',
                });
            } else {
                let newCartData = new CartCollection({
                    'user_id': user_id,
                    'template_id': data.template_id,
                    'quantity' : data.quantity,
                    'paper_size': data.paper_size,
                    'pages': data.pages,
                    'paper_type' : data.paper_type,
                    // 'purpose_of_design' : data.purpose_of_design,
                    // 'design_description' : data.design_description,  
                    // 'any_specific_design_idea' : data.any_specific_design_idea,
                    // 'idea_design_file' : data.idea_design_file,
                    // 'images' : data.images,
                    // 'other_notes' : data.other_notes,
                    'price' : data.price,
                    'total_price' : data.total_price,       
                    'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                });
                      newCartData.save((err, result) => {
                        if (err) {
                           return callback(err);
                        }
                           return callback(null, {
                                message: 'Cart created successfully.',
                                data: result
                            });
                       
                      
                    });
            }
           
        });

          
            
       

        
    }

    getAllCart(user_id, callback) {
       
        CartCollection.aggregate([           
            
            {
                $match: {
                    $and: [
                        { user_id: mongoose.Types.ObjectId(user_id) },
                    ]
                },
            },
                {
                    $project:
                        { _id: 1, user_id: 1, template_id: 1, quantity: 1, paper_size: 1, pages: 1, paper_type: 1, price: 1, totla_price: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Cart fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
   

      

    
}

module.exports = CartModel;
