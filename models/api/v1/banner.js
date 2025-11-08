'use strict';
const BannerCollection = require('../../../collections/banner');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class BannerModel {

    constructor() {
        this.upload = new UploadModel();
    }

    createBanner(data,file, callback) {

        this.upload.uploadImage('banner', file, (err, res) => {
            if (err) {
                return callback(err);
            }
           
          let video_url = res.Location;

          let newBannerData = new BannerCollection({
            'title': data.title,
            'description': data.description,
            // 'video' : video_url,          
            'video' : video_url.split('.com/')[1], 
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
              newBannerData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                    callback(null, {
                        message: 'Banner content created successfully.',
                        data: result
                    });
               
              
            });
            
        });

        
    }
    
   
    getBanner(id, callback) {
        BannerCollection.aggregate([
           
                      
            {
                $project:
                    { _id: 1, title: 1, description: 1, video: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Banner content fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateBanner(data, file, callback) {
        let bannerUpdate = {
            'title': data.title,
            'description': data.description,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        BannerCollection.findByIdAndUpdate({ "_id": data.id },bannerUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {

            if(file.length==0) {
                BannerCollection.findOne({ _id: data.id }, (err, bannerResult) => {
                    if (err) {
                        callback(err);
                    }
                    callback(null, {
                        message: 'Banner content updated successfully.',
                        data: bannerResult
                    });
                });
            } else {

                this.upload.uploadImage('banner', file, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    let video_url = res.Location;
    
                    let bannerVideoUpdate = {
                        // 'video': video_url,
                        'video': video_url.split('.com/')[1],
                        'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    };
    
                    BannerCollection.findByIdAndUpdate({ "_id": data.id },bannerVideoUpdate, (err, result) => {
                        if (err) {
                          return  callback(err);
                        }
    
                        BannerCollection.findOne({ _id: data.id }, (err, bannerResult) => {
                            if (err) {
                              return  callback(err);
                            }
                            callback(null, {
                                message: 'Banner content updated successfully.',
                                data: bannerResult
                            });
                        });
                    });
                });

            }
          
           

            
           }
        });
    }

   

   

    
}

module.exports = BannerModel;
