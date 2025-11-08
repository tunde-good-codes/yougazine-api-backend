'use strict';
const BlogCollection = require('../../../collections/blog');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class BlogModel {

    constructor() {
        this.upload = new UploadModel();
    }

    createBlog(data,file, callback) {

        this.upload.uploadImage('blog', file, (err, res) => {
            if (err) {
                return callback(err);
            }
           
          let image_url = res.Location;

          let newBlogData = new BlogCollection({
            'title': data.title,
            'slug': data.slug,
            'description': data.description,
            'category_id': data.category_id,
            // 'image' : image_url,
            'image' : image_url.split('.com/')[1],
            'author' : data.author,           
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
              newBlogData.save((err, result) => {
                if (err) {
                    callback(err);
                }
                    callback(null, {
                        message: 'Blog post created successfully.',
                        data: result
                    });
               
              
            });
            
        });

        
    }

    getAllBlog(callback) {
       
        BlogCollection.aggregate([

           
            {
                $lookup: {
                    from: "users",
                    as: "author_name",
                    let: {user_id: "$author"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
                        { $project : { first_name:1 } }
                    ]
                   
                }
            },
            {
                $unwind: {
                  path: "$author_name"
                }
              },
              {
                $set: {
                    author_name: "$author_name.first_name"
                }
              },
              
              {
                $lookup: {
                    from: "blog_categories",
                    as: "blog_category",
                    let: {category_id: "$category_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$category_id"]}}},
                        
                    ]
                   
                }
            },
            {
                $unwind: {
                  path: "$blog_category"
                }
              },

            {
                $set: {
                    blog_category: "$blog_category.name"
                }
              },
               
                {
                    $project:
                        { _id: 1, title: 1, slug: 1, description: 1, category_id: 1, author: 1, author_name: 1, blog_category: 1, image: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Blog posts fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getBlog(id, callback) {
        BlogCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },

           
            {
                $lookup: {
                    from: "users",
                    as: "author_name",
                    let: {user_id: "$author"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$user_id"]}}},
                        { $project : { first_name:1 } }
                    ]
                   
                }
            },
            {
                $unwind: {
                  path: "$author_name"
                }
              },
              {
                $set: {
                    author_name: "$author_name.first_name"
                }
              },
              
              {
                $lookup: {
                    from: "blog_categories",
                    as: "blog_category",
                    let: {category_id: "$category_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$category_id"]}}},
                        
                    ]
                   
                }
            },
            {
                $unwind: {
                  path: "$blog_category"
                }
              },

            {
                $set: {
                    blog_category: "$blog_category.name"
                }
              },

                      
            {
                $project:
                    { _id: 1, title: 1, slug: 1, description: 1, category_id: 1, author: 1, blog_category: 1, author_name: 1, image: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Blog post fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateBlog(data, file, callback) {
        let blogUpdate = {
            'title': data.title,
            'slug': data.slug,
            'description': data.description,
            'category_id': data.category_id,
            'author' : data.author,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        BlogCollection.findByIdAndUpdate({ "_id": data.id },blogUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {

            if(file.length==0) {
                BlogCollection.findOne({ _id: data.id }, (err, blogResult) => {
                    if (err) {
                        callback(err);
                    }
                    callback(null, {
                        message: 'Blog post updated successfully.',
                        data: blogResult
                    });
                });
            } else {

                this.upload.uploadImage('blog', file, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    let image_url = res.Location;
    
                    let blogImgUpdate = {
                        // 'image': image_url,
                        'image': image_url.split('.com/')[1],
                        'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    };
    
                    BlogCollection.findByIdAndUpdate({ "_id": data.id },blogImgUpdate, (err, result) => {
                        if (err) {
                          return  callback(err);
                        }
    
                        BlogCollection.findOne({ _id: data.id }, (err, blogResult) => {
                            if (err) {
                              return  callback(err);
                            }
                            callback(null, {
                                message: 'Blog post updated successfully.',
                                data: blogResult
                            });
                        });
                    });
                });

            }
          
           

            
           }
        });
    }

   

    deleteBlog(data, callback) {
        BlogCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
              
                return callback(null, {
                    message: 'Blog deleted successfully.'
                });
            }
        })
    }   
   

    
}

module.exports = BlogModel;
