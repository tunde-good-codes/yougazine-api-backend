'use strict';
const QualityCollection = require('../../../collections/quality');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class QualityModel {
    
    constructor() {
        this.upload = new UploadModel();
    }

    getAllQuality(callback) {
      
        QualityCollection.aggregate([

            {
                $project:
                    { _id: 1, name: 1, image: 1, created_at: 1, updated_at: 1 }
            }], function (err, result) {
                if (err) {
                    callback(err);
                }

                if (result) {
                  
                    callback(null, {
                        'message': 'All Quality fetched successfully',
                        'data': result
                    });
                }
            });

    }


    getQuality(id, callback) {
        
        QualityCollection.aggregate([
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
                    'message': `Quality fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateQuality(data, file, callback) {
        let qualityUpdate = {
            'name': data.name,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        QualityCollection.findByIdAndUpdate({ "_id": data.id }, qualityUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {

                if (file.length == 0) {
                    QualityCollection.findOne({ _id: data.id }, (err, qualityResult) => {
                        if (err) {
                            callback(err);
                        }
                        callback(null, {
                            message: 'Quality updated successfully.',
                            data: qualityResult
                        });
                    });
                } else {

                    this.upload.uploadImage('quality', file, (err, res) => {
                        if (err) {
                            return callback(err);
                        }
                        let img = res.Location;

                        let qualityImgUpdate = {
                            'image': img.split('.com/')[1],
                            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        QualityCollection.findByIdAndUpdate({ "_id": data.id }, qualityImgUpdate, (err, result) => {
                            if (err) {
                                callback(err);
                            }

                            QualityCollection.findOne({ _id: data.id }, (err, qualityResult) => {
                                if (err) {
                                    callback(err);
                                }
                                callback(null, {
                                    message: 'Quality updated successfully.',
                                    data: qualityResult
                                });
                            });
                        });
                    });

                }




            }
        });
    }



    deleteQuality(data, callback) {
       
        QualityCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        return callback(null, {
                            message: 'Quality deleted successfully.'
                        });
                    }
                });
           


    }

    createQuality(data, file, callback) {

        this.upload.uploadImage('quality', file, (err, res) => {
            if (err) {
                return callback(err);
            }

            let img = res.Location;

            let newQualityData = new QualityCollection({
                'name': data.name,
                'image': img.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newQualityData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Quality added successfully.',
                    data: result
                });


            });

        });


    }
}

module.exports = QualityModel;
