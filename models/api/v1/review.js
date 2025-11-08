'use strict';
const ReviewCollection = require('../../../collections/review');
const ReviewImagesCollection = require('../../../collections/review_images');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class ReviewModel {

    constructor() {
        this.upload = new UploadModel();
    }

    createReview(user, data,files, callback) {
        
        ReviewCollection.findOne({ user_id: user.id, template_id: data.template_id }, (err, reviewResult) => {
            if (err) {
               return callback(err);
            }

          if(reviewResult) {

                return callback({message: 'Review already exists'});

                } else {

            let newReviewData = new ReviewCollection({
                'user_id': user.id,
                'template_id': data.template_id,
                'description': data.description,
                'rating': data.rating,
                'title': data.title,
                'name': user.first_name,
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newReviewData.save((err, result) => {
                if (err) {
                    callback(err);
                }

                if(result) {
    
                // if(files[0]) {
                //     this.upload.uploadMultipleImage('reviewimages', files, (err, res) => {
                //         if (err) {
                //             return callback(err);
                //         }
                //         //console.log(res);
                       
                //         let review_images = [];
                //         for (let i = 0; i < res.length; i++) {                            
                //             let filepath = res[i].Location;
                //             review_images.push({
                //                 'review_id': mongoose.Types.ObjectId(result._id),
                //                 // 'image': filepath,
                //                 'image': filepath.split('.com/')[1],
                //                 'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                //             });
                //         }
    
                //         ReviewImagesCollection.insertMany(review_images, (err, fileResult) => {
                //             if (err) {
                //                 return callback(err);
                //             }
                           
                //         });
                //     });
                // }
                    callback(null, {
                        message: 'Review created successfully.',
                        data: result
                    });
                } else {
                    callback({message: 'Something went wrong..'});
                }
               
              
            });
        }
        });

        
    }

    getAllReview(template_id, callback) {
       
        ReviewCollection.aggregate([
            {
                $match: {
                    $and: [
                        { template_id: mongoose.Types.ObjectId(template_id) },
                        { status: 'approved' },
                    ]
                },
            },
                {
                    $project:
                        { _id: 1, user_id: 1, template_id: 1, name: 1, title: 1, description: 1, rating: 1, status: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Reviews fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getReview(id, callback) {
        ReviewCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },

           
            // {
            //     $lookup: {
            //         from: "users",
            //         as: "user_name",
            //         let: {user_id: "$user_id"},
            //         pipeline: [
            //             {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
            //             { $project : { first_name:1 } }
            //         ]
                   
            //     }
            // },
            // {
            //     $unwind: {
            //       path: "$user_name"
            //     }
            //   },
            //   {
            //     $set: {
            //         user_name: "$user_name.first_name"
            //     }
            //   },              
            
           
           
            {
                $project:
                    { _id: 1, user_id: 1, template_id: 1, name: 1, title: 1, description: 1, rating: 1, status: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Review fetched Successfully`,
                    'data': result
                });
            }
        });
    }

   

    deleteReview(data, callback) {
        ReviewCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {
                // ReviewImagesCollection.deleteMany({ review_id: data.id }, (err, res) => {
                //     if (err) {
                //         callback(err);
                //     }
                // });
               

                return callback(null, {
                    message: 'Review deleted successfully.'
                });
            }
        })
    }   
   

    deleteReviewImage(data, callback) {
        ReviewImagesCollection.findOne({_id: data.id}, (err, reviewImg) => {

            if(err) {
                callback(err)
            }

            if(reviewImg) {
              
                ReviewImagesCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                        callback(err);
                    }
        
                    if (result) {
                      
                        return callback(null, {
                            message: 'Review Image deleted successfully.'
                        });
                    }
                })
            } else {
                return callback({
                    message: 'Review Image does not exists.'
                })
            }
            
        })
        
    }

    updateReviewStatus(data, callback) {
        let statusUpdate = {
            'status': 'approved',
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        ReviewCollection.findByIdAndUpdate({ "_id": data.id },statusUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {
            ReviewCollection.findOne({ _id: data.id }, (err, reviewResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Review updated successfully.',
                    data: reviewResult
                });
            });
           }
        });
    }
}

module.exports = ReviewModel;
