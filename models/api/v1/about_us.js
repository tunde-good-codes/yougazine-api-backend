'use strict';
const AboutUsCollection = require('../../../collections/about_us');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class AboutUsModel {

    constructor() {
        this.upload = new UploadModel();
    }

    // createAboutUs(data,file, callback) {

    //     this.upload.uploadImage('about', file, (err, res) => {
    //         if (err) {
    //             return callback(err);
    //         }
           
    //       let image_url = res.Location;

    //       let newAboutUsData = new AboutUsCollection({
    //         'title': data.title,
    //         'description': data.description,
    //         'image' : image_url,          
    //         'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
    //     });
    //           newAboutUsData.save((err, result) => {
    //             if (err) {
    //                 callback(err);
    //             }
    //                 callback(null, {
    //                     message: 'AboutUs content created successfully.',
    //                     data: result
    //                 });
               
              
    //         });
            
    //     });

        
    // }
    
   
    getAboutUs(id, callback) {
        AboutUsCollection.aggregate([
           
                      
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
                    'message': `About Us content fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateAboutUs(data, file, callback) {
        let aboutUsUpdate = {
            'title': data.title,
            'description': data.description,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        AboutUsCollection.findByIdAndUpdate({ "_id": data.id },aboutUsUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {

            if(file.length==0) {
                AboutUsCollection.findOne({ _id: data.id }, (err, aboutUsResult) => {
                    if (err) {
                        callback(err);
                    }
                    callback(null, {
                        message: 'About Us content updated successfully.',
                        data: aboutUsResult
                    });
                });
            } else {

                this.upload.uploadImage('about', file, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    let image_url = res.Location;
    
                    let aboutUsImgUpdate = {
                        // 'image': image_url,
                        'image': image_url.split('.com/')[1],
                        'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    };
    
                    AboutUsCollection.findByIdAndUpdate({ "_id": data.id },aboutUsImgUpdate, (err, result) => {
                        if (err) {
                          return  callback(err);
                        }
    
                        AboutUsCollection.findOne({ _id: data.id }, (err, aboutUsResult) => {
                            if (err) {
                              return  callback(err);
                            }
                            callback(null, {
                                message: 'About Us content updated successfully.',
                                data: aboutUsResult
                            });
                        });
                    });
                });

            }
          
           

            
           }
        });
    }

   

   

    
}

module.exports = AboutUsModel;
