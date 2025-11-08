'use strict';
const WhyYouNeedCollection = require('../../../collections/whyyou_need');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class WhyYouNeedModel {

    constructor() {
        this.upload = new UploadModel();
    }

    // createWhyYouNeed(data,file, callback) {

    //     this.upload.uploadImage('whyyou_need', file, (err, res) => {
    //         if (err) {
    //             return callback(err);
    //         }
           
    //       let image_url = res.Location;

    //       let newWhyYouNeedData = new WhyYouNeedCollection({
    //         'title': data.title,
    //         'description': data.description,
    //         'image' : image_url,          
    //         'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
    //     });
    //           newWhyYouNeedData.save((err, result) => {
    //             if (err) {
    //                 callback(err);
    //             }
    //                 callback(null, {
    //                     message: 'Why You Need content created successfully.',
    //                     data: result
    //                 });
               
              
    //         });
            
    //     });

        
    // }
    
   
    getWhyYouNeed(id, callback) {
        WhyYouNeedCollection.aggregate([
           
                      
            {
                $project:
                    { _id: 1, title: 1, description: 1, image: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Why You Need content fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateWhyYouNeed(data, file, callback) {
        let whyYouNeedUpdate = {
            'title': data.title,
            'description': data.description,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        WhyYouNeedCollection.findByIdAndUpdate({ "_id": data.id },whyYouNeedUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {

            if(file.length==0) {
                whyYouNeedCollection.findOne({ _id: data.id }, (err, whyYouNeedResult) => {
                    if (err) {
                        callback(err);
                    }
                    callback(null, {
                        message: 'Why You Need content updated successfully.',
                        data: whyYouNeedResult
                    });
                });
            } else {

                this.upload.uploadImage('whyyou_need', file, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    let image_url = res.Location;
    
                    let whyYouNeedImgUpdate = {
                        // 'image': image_url,
                        'image': image_url.split('.com/')[1],
                        'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    };
    
                    WhyYouNeedCollection.findByIdAndUpdate({ "_id": data.id },whyYouNeedImgUpdate, (err, result) => {
                        if (err) {
                          return  callback(err);
                        }
    
                        WhyYouNeedCollection.findOne({ _id: data.id }, (err, whyYouNeedResult) => {
                            if (err) {
                              return  callback(err);
                            }
                            callback(null, {
                                message: 'Why You Need content updated successfully.',
                                data: whyYouNeedResult
                            });
                        });
                    });
                });

            }
          
           

            
           }
        });
    }

   

   

    
}

module.exports = WhyYouNeedModel;
