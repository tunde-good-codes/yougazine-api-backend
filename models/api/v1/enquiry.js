'use strict';
const EnquiryCollection = require('../../../collections/enquiry');
const mongoose = require('mongoose');
const moment = require('moment');

class EnquiryModel {

    constructor() {

    }

    createEnquiry(data, callback) {

        let newEnquiryData = new EnquiryCollection({
            'template_id': data.template_id,
            'type': data.type,
            'pages': data.pages,
            'quantity': data.quantity,
            'first_name': data.first_name,
            'last_name': data.last_name,
            'email': data.email,
            'mobile': data.mobile,
            'country': data.country,
            'state': data.state,
            'city': data.city,
            'address': data.address,            
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newEnquiryData.save((err, result) => {
            if (err) {
               return callback(err);
            }
               return callback(null, {
                    message: 'Enquiry created successfully.',
                    data: result
                });
           
          
        });
    }

    getAllEnquiry(user, callback) {
       
        EnquiryCollection.aggregate([
               
                {
                    $project:
                        { _id: 1, template_id: 1, type: 1, pages: 1, quantity: 1, first_name: 1, last_name: 1, mobile: 1, country: 1, state: 1, city: 1, address: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Enquiries fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getEnquiry(id, callback) {

        EnquiryCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $project:
                { _id: 1, template_id: 1, type: 1, pages: 1, quantity: 1, first_name: 1, last_name: 1, mobile: 1, country: 1, state: 1, city: 1, address: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Enquiry fetched Successfully`,
                    'data': result
                });
            }
        });
    }

   
    deleteEnquiry(data, callback) {
        EnquiryCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Enquiry deleted successfully.'
                });
            }
        })
    }

    
}

module.exports = EnquiryModel;
