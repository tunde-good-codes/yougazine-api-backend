'use strict';
const PageCollection = require('../../../collections/page');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class PageModel {
    
    constructor() {
        this.upload = new UploadModel();
    }

    getAllPage(callback) {
      
        PageCollection.aggregate([

            {
                $project:
                    { _id: 1, value: 1, image: 1, created_at: 1, updated_at: 1 }
            }], function (err, result) {
                if (err) {
                    callback(err);
                }

                if (result) {
                  
                    callback(null, {
                        'message': 'All Pages fetched successfully',
                        'data': result
                    });
                }
            });

    }


    getPage(id, callback) {
        
        PageCollection.aggregate([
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
                    'message': `Pages fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updatePage(data, file, callback) {
        let pageUpdate = {
            'value': data.value,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        PageCollection.findByIdAndUpdate({ "_id": data.id }, pageUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {

                if (file.length == 0) {
                    PageCollection.findOne({ _id: data.id }, (err, pageResult) => {
                        if (err) {
                            callback(err);
                        }
                        callback(null, {
                            message: 'Pages updated successfully.',
                            data: pageResult
                        });
                    });
                } else {

                    this.upload.uploadImage('page', file, (err, res) => {
                        if (err) {
                            return callback(err);
                        }
                        let img = res.Location;

                        let pageImgUpdate = {
                            'image': img.split('.com/')[1],
                            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                        };

                        PageCollection.findByIdAndUpdate({ "_id": data.id }, pageImgUpdate, (err, result) => {
                            if (err) {
                                callback(err);
                            }

                            PageCollection.findOne({ _id: data.id }, (err, pageResult) => {
                                if (err) {
                                    callback(err);
                                }
                                callback(null, {
                                    message: 'Pages updated successfully.',
                                    data: pageResult
                                });
                            });
                        });
                    });

                }




            }
        });
    }



    deletePage(data, callback) {
       
        PageCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        return callback(null, {
                            message: 'Pages deleted successfully.'
                        });
                    }
                });
           


    }

    createPage(data, file, callback) {

        this.upload.uploadImage('page', file, (err, res) => {
            if (err) {
                return callback(err);
            }

            let img = res.Location;

            let newPageData = new PageCollection({
                'value': data.value,
                'image': img.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newPageData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Pages added successfully.',
                    data: result
                });


            });

        });


    }
}

module.exports = PageModel;
