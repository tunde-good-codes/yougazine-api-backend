'use strict';
const FaqCollection = require('../../../collections/faq');
const mongoose = require('mongoose');
const moment = require('moment');

class FaqModel {

    constructor() {

    }

    getAllFaq(user, callback) {
       
            FaqCollection.aggregate([
               
                {
                    $project:
                        { _id: 1, question: 1, answer: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Faqs fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getFaq(id, callback) {
        FaqCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $project:
                    { _id: 1, question: 1, answer: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Faq fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateFaq(data, callback) {
        let faqUpdate = {
            'question': data.question ? data.question : undefined,
            'answer': data.answer ? data.answer : undefined,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        FaqCollection.findByIdAndUpdate({ "_id": data.id },faqUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {
            FaqCollection.findOne({ _id: data.id }, (err, faqResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Faq updated successfully.',
                    data: faqResult
                });
            });
           }
        });
    }

  

    deleteFaq(data, callback) {
        FaqCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Faq deleted successfully.'
                });
            }
        })
    }

    createFaq(data, callback) {
        let newFaqData = new FaqCollection({
            'question': data.question ? data.question : undefined,
            'answer': data.answer ? data.answer : undefined,
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newFaqData.save((err, result) => {
            if (err) {
                callback(err);
            }
                callback(null, {
                    message: 'Faq created successfully.',
                    data: result
                });
           
          
        });
    }
}

module.exports = FaqModel;
