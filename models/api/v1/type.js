'use strict';
const TypeCollection = require('../../../collections/type');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class TypeModel {
    
    constructor() {
        this.upload = new UploadModel();
    }

    getAllType(callback) {
      
        TypeCollection.aggregate([

            {
                $project:
                    { _id: 1, name: 1, image: 1, created_at: 1, updated_at: 1 }
            }], function (err, result) {
                if (err) {
                    callback(err);
                }

                if (result) {
                  
                    callback(null, {
                        'message': 'All Types fetched successfully',
                        'data': result
                    });
                }
            });

    }


    getType(id, callback) {
        
        TypeCollection.aggregate([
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
                    'message': `Type fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateType(data, file, callback) {
        let typeUpdate = {
            'name': data.name,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        TypeCollection.findByIdAndUpdate({ "_id": data.id }, typeUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {

                if (file.length == 0) {
                    TypeCollection.findOne({ _id: data.id }, (err, typeResult) => {
                        if (err) {
                            callback(err);
                        }
                        callback(null, {
                            message: 'Type updated successfully.',
                            data: typeResult
                        });
                    });
                } else {

                    this.upload.uploadImage('type', file, (err, res) => {
                        if (err) {
                            return callback(err);
                        }
                        let img = res.Location;

                        let typeImgUpdate = {
                            'image': img.split('.com/')[1],
                            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        TypeCollection.findByIdAndUpdate({ "_id": data.id }, typeImgUpdate, (err, result) => {
                            if (err) {
                                callback(err);
                            }

                            TypeCollection.findOne({ _id: data.id }, (err, typeResult) => {
                                if (err) {
                                    callback(err);
                                }
                                callback(null, {
                                    message: 'Type updated successfully.',
                                    data: typeResult
                                });
                            });
                        });
                    });

                }




            }
        });
    }



    deleteType(data, callback) {
       
        TypeCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        return callback(null, {
                            message: 'Type deleted successfully.'
                        });
                    }
                });
           


    }

    createType(data, file, callback) {

        this.upload.uploadImage('type', file, (err, res) => {
            if (err) {
                return callback(err);
            }

            let img = res.Location;

            let newTypeData = new TypeCollection({
                'name': data.name,
                'image': img.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newTypeData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Type added successfully.',
                    data: result
                });


            });

        });


    }
}

module.exports = TypeModel;
