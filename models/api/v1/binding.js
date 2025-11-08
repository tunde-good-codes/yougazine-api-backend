'use strict';
const BindingCollection = require('../../../collections/binding');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class BindingModel {
    
    constructor() {
        this.upload = new UploadModel();
    }

    getAllBinding(callback) {
      
        BindingCollection.aggregate([

            {
                $project:
                    { _id: 1, name: 1, image: 1, created_at: 1, updated_at: 1 }
            }], function (err, result) {
                if (err) {
                    callback(err);
                }

                if (result) {
                  
                    callback(null, {
                        'message': 'All Binding fetched successfully',
                        'data': result
                    });
                }
            });

    }


    getBinding(id, callback) {
        
        BindingCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },

            {
                $project:
                    { _id: 1, name: 1, image: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
               
                callback(null, {
                    'message': `Binding fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateBinding(data, file, callback) {
        let bindingUpdate = {
            'name': data.name,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        BindingCollection.findByIdAndUpdate({ "_id": data.id }, bindingUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {

                if (file.length == 0) {
                    BindingCollection.findOne({ _id: data.id }, (err, bindingResult) => {
                        if (err) {
                            callback(err);
                        }
                        callback(null, {
                            message: 'Binding updated successfully.',
                            data: bindingResult
                        });
                    });
                } else {

                    this.upload.uploadImage('binding', file, (err, res) => {
                        if (err) {
                            return callback(err);
                        }
                        let img = res.Location;

                        let bindingImgUpdate = {
                            'image': img.split('.com/')[1],
                            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        BindingCollection.findByIdAndUpdate({ "_id": data.id }, bindingImgUpdate, (err, result) => {
                            if (err) {
                                callback(err);
                            }

                            BindingCollection.findOne({ _id: data.id }, (err, bindingResult) => {
                                if (err) {
                                    callback(err);
                                }
                                callback(null, {
                                    message: 'Binding updated successfully.',
                                    data: bindingResult
                                });
                            });
                        });
                    });

                }




            }
        });
    }



    deleteBinding(data, callback) {
       
        BindingCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        return callback(null, {
                            message: 'Binding deleted successfully.'
                        });
                    }
                });
           


    }

    createBinding(data, file, callback) {

        this.upload.uploadImage('binding', file, (err, res) => {
            if (err) {
                return callback(err);
            }

            let img = res.Location;

            let newBindingData = new BindingCollection({
                'name': data.name,
                'image': img.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newBindingData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Binding added successfully.',
                    data: result
                });


            });

        });


    }
}

module.exports = BindingModel;
