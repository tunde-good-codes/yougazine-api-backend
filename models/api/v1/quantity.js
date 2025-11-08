'use strict';
const QuantityCollection = require('../../../collections/quantity');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class QuantityModel {
    
    constructor() {
        this.upload = new UploadModel();
    }

    getAllQuantity(callback) {
      
        QuantityCollection.aggregate([

            {
                $project:
                    { _id: 1, value: 1, image: 1, created_at: 1, updated_at: 1 }
            }], function (err, result) {
                if (err) {
                    callback(err);
                }

                if (result) {
                  
                    callback(null, {
                        'message': 'All Quantity fetched successfully',
                        'data': result
                    });
                }
            });

    }


    getQuantity(id, callback) {
        
        QuantityCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },

            {
                $project:
                    { _id: 1, value: 1, image: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
               
                callback(null, {
                    'message': `Quantity fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateQuantity(data, file, callback) {
        let quantityUpdate = {
            'value': data.value,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        QuantityCollection.findByIdAndUpdate({ "_id": data.id }, quantityUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {

                if (file.length == 0) {
                    QuantityCollection.findOne({ _id: data.id }, (err, quantityResult) => {
                        if (err) {
                            callback(err);
                        }
                        callback(null, {
                            message: 'Quantity updated successfully.',
                            data: quantityResult
                        });
                    });
                } else {

                    this.upload.uploadImage('quantity', file, (err, res) => {
                        if (err) {
                            return callback(err);
                        }
                        let img = res.Location;

                        let quantityImgUpdate = {
                            'image': img.split('.com/')[1],
                            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        QuantityCollection.findByIdAndUpdate({ "_id": data.id }, quantityImgUpdate, (err, result) => {
                            if (err) {
                                callback(err);
                            }

                            QuantityCollection.findOne({ _id: data.id }, (err, quantityResult) => {
                                if (err) {
                                    callback(err);
                                }
                                callback(null, {
                                    message: 'Quantity updated successfully.',
                                    data: quantityResult
                                });
                            });
                        });
                    });

                }




            }
        });
    }



    deleteQuantity(data, callback) {
       
        QuantityCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        return callback(null, {
                            message: 'Quantity deleted successfully.'
                        });
                    }
                });
           


    }

    createQuantity(data, file, callback) {

        this.upload.uploadImage('quantity', file, (err, res) => {
            if (err) {
                return callback(err);
            }

            let img = res.Location;

            let newQuantityData = new QuantityCollection({
                'value': data.value,
                'image': img.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newQuantityData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Quantity added successfully.',
                    data: result
                });


            });

        });


    }
}

module.exports = QuantityModel;
