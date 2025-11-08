'use strict';
const TestimonialCollection = require('../../../collections/testimonial');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class TestimonialModel {

    constructor() {
        this.upload = new UploadModel();
    }

    createTestimonial(data,file, callback) {

        this.upload.uploadImage('testimonial', file, (err, res) => {
            if (err) {
                return callback(err);
            }
           
          let image_url = res.Location;

          let newTestimonialData = new TestimonialCollection({
            'name': data.name,
            'designation': data.designation,
            'description' : data.description,
            'email': data.email,
            'mobile': data.mobile,
            'rating' : data.rating,
            'featured' : data.featured,
            // 'image' : image_url,           
            'image' : image_url.split('.com/')[1],
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
              newTestimonialData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                    callback(null, {
                        message: 'Testimonial created successfully.',
                        data: result
                    });
               
              
            });
            
        });

        
    }

    getAllTestimonial(callback) {
       
        TestimonialCollection.aggregate([           
            
               
                {
                    $project:
                        { _id: 1, name: 1, designation: 1, description: 1, email: 1, mobile: 1, rating: 1, featured: 1, image: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Testimonials fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getTestimonial(id, callback) {
        TestimonialCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },

                      
            {
                $project:
                    { _id: 1, name: 1, designation: 1, description: 1, email: 1, mobile: 1, rating: 1, featured: 1, image: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Testimonial fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateTestimonial(data, file, callback) {
        let testimonialUpdate = {
            'name': data.name,
            'designation': data.designation,
            'description': data.description,
            'email': data.email,
            'mobile' : data.mobile,
            'rating' : data.rating,
            'featured' : data.featured,            
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        TestimonialCollection.findByIdAndUpdate({ "_id": data.id },testimonialUpdate, (err, result) => {
            if (err) {
               return callback(err);
            }

           if(result) {

            if(file.length==0) {
                TestimonialCollection.findOne({ _id: data.id }, (err, testimonialResult) => {
                    if (err) {
                       return callback(err);
                    }
                    callback(null, {
                        message: 'Testimonial updated successfully.',
                        data: testimonialResult
                    });
                });
            } else {

                this.upload.uploadImage('testimonial', file, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    let image_url = res.Location;
    
                    let testimonialImgUpdate = {
                        // 'image': image_url,
                        'image': image_url.split('.com/')[1],
                        'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    };
    
                    TestimonialCollection.findByIdAndUpdate({ "_id": data.id },testimonialImgUpdate, (err, result) => {
                        if (err) {
                          return  callback(err);
                        }
    
                        TestimonialCollection.findOne({ _id: data.id }, (err, testimonialResult) => {
                            if (err) {
                              return  callback(err);
                            }
                            callback(null, {
                                message: 'Testimonial updated successfully.',
                                data: testimonialResult
                            });
                        });
                    });
                });

            }
          
           

            
           }
        });
    }

   

    deleteTestimonial(data, callback) {
        TestimonialCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
              
                return callback(null, {
                    message: 'Testimonial deleted successfully.'
                });
            }
        })
    }   
   

    
}

module.exports = TestimonialModel;
