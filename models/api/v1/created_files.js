'use strict';
const CreatedFileCollection = require('../../../collections/created_files');
const OrderItemCollection = require('../../../collections/order_items');
const ProjectCollection = require('../../../collections/project');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');
const async = require('async');

class CreadFilesModel {

    constructor() {
        this.upload = new UploadModel();
    }

    uploadCreatedPdf(data, file, callback) {

        OrderItemCollection.findOne({ _id: data.orderitem_id }, (err, orderitemResult) => {
            if (err) {
                callback(err);
            }

            if(orderitemResult) {

        this.upload.uploadImage('createdfiles', file, (err, res) => {
            if (err) {
                return callback(err);
            }
            let icon_img = res.Location;

            let newCreateFileData = new CreatedFileCollection({
                'orderitem_id': data.orderitem_id,
                'pdf_file': icon_img.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });

            newCreateFileData.save((err, result) => {
                if (err) {
                    callback(err);
                }

              return callback(null, {
                    message: 'Created PDF file uploaded successfully.',
                    data: result
                });
            });
        });

    } else {
        callback({
            message: 'No Order Item exists.'
        });
    }
    
});


    }  



    getCreatedFiles(data, callback) {
       
        CreatedFileCollection.aggregate([ 
            {
                $match: {
                    $and: [
                        { orderitem_id: mongoose.Types.ObjectId(data.id) },
                    ]
                },
            },          
            
            {
                $lookup: {
                    from: "order_items",
                    as: "order_item",
                    let: {orderitem_id: "$orderitem_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$orderitem_id"]}}},
                        
                    ]
                   
                }
            },
            { "$unwind": "$order_item" },
                {
                    $project:
                        { _id: 1, orderitem_id: 1, pdf_file: 1, order_item: 1, status: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Created pdf files fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

    approveDraft(data, callback) {
        let draftUpdate = {
            'status': 'approved',
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        CreatedFileCollection.findByIdAndUpdate({ "_id": data.id },draftUpdate, (err, result) => {
            if (err) {
               return callback(err);
            }

           if(result) {

            let projectUpdate = {
                'status': 'under_printing',
                'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
            };
            ProjectCollection.updateOne({ orderitem_id: result.orderitem_id },draftUpdate, (err, projresult) => {
                if (err) {
                   return callback(err);
                }
            });

            CreatedFileCollection.findOne({ _id: data.id }, (err, draftResult) => {
                if (err) {
                  return callback(err);
                }
                callback(null, {
                    message: 'Draft Approved successfully.',
                    data: draftResult
                });
            });
           }
        });
    }
        
       
      

    
}

module.exports = CreadFilesModel;
