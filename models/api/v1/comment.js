'use strict';
const CommentCollection = require('../../../collections/comment');
const mongoose = require('mongoose');
const moment = require('moment');

class CommentModel {

    constructor() {
        
    }

    createComment(data, callback) {  

            let newCommentData = new CommentCollection({
                'draft_id': data.draft_id,
                'x_coordinate': data.x,
                'y_coordinate': data.y,
                'comment': data.comment,
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newCommentData.save((err, result) => {
                if (err) {
                    callback(err);
                }

                if(result) {    
               
                    callback(null, {
                        message: 'Comment created successfully.',
                        data: result
                    });
                } else {
                    callback({message: 'Something went wrong..'});
                }
               
              
            });
       
       

        
    }    
   

    resolveComment(data, callback) {

        let statusUpdate = {
            'status': 'resolved',
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        CommentCollection.findByIdAndUpdate({ "_id": data.id },statusUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {
            CommentCollection.findOne({ _id: data.id }, (err, commentResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Comment Resolved successfully.',
                    data: commentResult
                });
            });
           }
        });
    }

    deleteComment(data, callback) {

        CommentCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {

                return callback(null, {
                    message: 'Comment deleted successfully.'
                });
            }
        })
    } 

    updateComment(data, callback) {

        CommentCollection.findOne({ _id: data.id }, (err, chkComment) => {
            if (err) {
               return  callback(err);
            }
            if(chkComment) {

                let commentUpdate = {
                    'draft_id': data.draft_id,
                    'x_coordinate': data.x,
                    'y_coordinate': data.y,
                    'comment': data.comment,
                    'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                };
                CommentCollection.findByIdAndUpdate({ "_id": data.id },commentUpdate, (err, result) => {
                    if (err) {
                       return callback(err);
                    }

                if(result) {
                    CommentCollection.findOne({ _id: data.id }, (err, commentResult) => {
                        if (err) {
                           return callback(err);
                        }
                        callback(null, {
                            message: 'Comment Updated successfully.',
                            data: commentResult
                        });
                    });
                }
                });

            } else {
                return callback({message: 'No Comment exists'})
            }
        });

    }


}

module.exports = CommentModel;
