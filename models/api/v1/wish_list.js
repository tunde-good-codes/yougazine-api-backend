'use strict';
const WishListCollection = require('../../../collections/wish_list');
const mongoose = require('mongoose');
const moment = require('moment');

class WishListModel {

    constructor() {

    }

    createWishList(user_id, data, callback) {

        WishListCollection.findOne({ template_id: data.template_id, user_id : user_id }, (err, wishListResult) => {
            if (err) {
              return  callback(err);
            }
            if(wishListResult) {
                return callback(null, {
                    message: 'Already added to Wishlist.',
                });
            } else {

        let newWishListData = new WishListCollection({
            'user_id': user_id,
            'template_id': data.template_id,
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newWishListData.save((err, result) => {
            if (err) {
               return callback(err);
            }
               return callback(null, {
                    message: 'Wish List created successfully.',
                    data: result
                });
           
          
        });
     }
    });
    }

    getAllWishList(user_id, callback) {
       
        WishListCollection.aggregate([
            {
                $match: {
                    $and: [
                        { user_id: mongoose.Types.ObjectId(user_id) },
                    ]
                },
            },

            {
                $lookup: {
                    from: "users",
                    as: "user",
                    let: {user_id: "$user_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
                        { $project : { _id:1, first_name:1, last_name: 1, email:1, mobile:1 } }
                        
                    ]
                   
                }
            },
            { "$unwind": "$user" },
            {
                $lookup: {
                    from: "templates",
                    as: "template",
                    let: {template_id: "$template_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$template_id"]}}},
                        
                    ]
                   
                }
            },
            { "$unwind": "$template" },

            {
                $lookup: {
                    from: "template_images",
                    as: "preview_images",
                    let: {template_id: "$template_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$template_id", "$$template_id"]}}},
                        
                    ]
                   
                }
            },
            {
                $set: {
                    preview_images: { $arrayElemAt: ["$preview_images.image", 0] }
                }
              },
               
                {
                    $project:
                        { _id: 1, user_id: 1, template_id: 1, user: 1, template: 1, preview_images: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Wish List fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getWishList(id, callback) {

        WishListCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
            {
                $lookup: {
                    from: "users",
                    as: "user",
                    let: {user_id: "$user_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
                        { $project : { _id:1, first_name:1, last_name: 1, email:1, mobile:1 } }
                    ]
                   
                }
            },
            { "$unwind": "$user" },
            {
                $lookup: {
                    from: "templates",
                    as: "template",
                    let: {template_id: "$template_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$template_id"]}}},
                        
                    ]
                   
                }
            },
            { "$unwind": "$template" },

            {
                $lookup: {
                    from: "template_images",
                    as: "preview_images",
                    let: {template_id: "$template_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$template_id", "$$template_id"]}}},
                        
                    ]
                   
                }
            },
            {
                $set: {
                    preview_images: { $arrayElemAt: ["$preview_images.image", 0] }
                }
              },
           
            {
                $project:
                { _id: 1, user_id: 1, template_id: 1, user: 1, template: 1, preview_images: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Wish List fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    

    deleteWishList(data, callback) {
        WishListCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Wish List deleted successfully.'
                });
            }
        })
    }

    
}

module.exports = WishListModel;
