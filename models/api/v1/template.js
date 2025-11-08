'use strict';
const TemplateCollection = require('../../../collections/template');
const TemplatePriceCollection = require('../../../collections/template_price');
const TemplateImagesCollection = require('../../../collections/template_images');
const CategoryCollection = require('../../../collections/category');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');
const slugify = require('slugify');

class TemplateModel {
  constructor() {
    this.upload = new UploadModel();
  }

  getAllTemplate(data, callback) {
    // const getSigned = (icon_image, callb) => {
    //     this.upload.getSignedUrl(icon_image, (url) => {
    //         callb(url);
    //     })
    // };
    let match = {};
    if (data.search_keyword) {
      // match.name = new RegExp(data.search, "i");
      match.$or = [
        { name: new RegExp(data.search_keyword, 'i') },
        { short_description: new RegExp(data.search_keyword, 'i') },
        { details: new RegExp(data.search_keyword, 'i') },
        { production_time: new RegExp(data.search_keyword, 'i') }
      ];
    }

    TemplateCollection.aggregate(
      [
        { $set: { category_id: { $toObjectId: '$category_id' } } },
        {
          $match: match
        },

        {
          $lookup: {
            from: 'categories',
            as: 'category',
            let: { category_id: '$category_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_images',
            as: 'preview_images',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },
        {
          $lookup: {
            from: 'reviews',
            as: 'reviews',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $addFields: {
            review_count: { $size: '$reviews' }, // Count of reviews
            rating: { $avg: '$reviews.rating' } // Avg of rating
          }
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category_id: 1,
            short_description: 1,
            details: 1,
            production_time: 1,
            rating: 1,
            cover_image: 1,
            pdf_file: 1,
            category: 1,

            preview_images: 1,
            reviews: 1,
            paper_size: 1,
            created_at: 1,
            updated_at: 1,
            review_count: 1,
            tags: 1
          }
        },
        { $sort: { created_at: -1 } }
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          // result.__v = undefined;
          //     const updatedResult = [ ...result ];
          // console.log(updatedResult);
          // result.map((r, index) => {
          //     r.preview_images?.map((pi,jIndex) => {
          //         getSigned(pi.image, (url) => {
          //             updatedResult[index].preview_images[jIndex].image = url;
          //         });
          //     })

          //     getSigned(r.pdf_file, (url) => {
          //         updatedResult[index].pdf_file = url;
          //     });

          // })
          callback(null, {
            message: 'All Templates fetched successfully',
            //'data': updatedResult
            data: result
          });
        }
      }
    );
  }

  getTemplate(id, callback) {
    // const getSigned = (icon_image, callb) => {
    //     this.upload.getSignedUrl(icon_image, (url) => {
    //         callb(url);
    //     })
    // };
    TemplateCollection.aggregate(
      [
        {
          $match: {
            $and: [{ _id: mongoose.Types.ObjectId(id) }]
          }
        },

        { $set: { category_id: { $toObjectId: '$category_id' } } },
        {
          $lookup: {
            from: 'categories',
            as: 'category',
            let: { category_id: '$category_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_prices',
            as: 'prices',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } },
              {
                $lookup: {
                  from: 'pages',
                  as: 'pages',
                  let: { page_id: '$pages' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } }
                  ]
                }
              },
              { $unwind: '$pages' },
              {
                $lookup: {
                  from: 'quantities',
                  as: 'quantity',
                  let: { quantity_id: '$quantity' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } } }
                  ]
                }
              },
              { $unwind: '$quantity' },
              {
                $lookup: {
                  from: 'qualities',
                  as: 'quality',
                  let: { quality_id: '$quality' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quality_id'] } } }
                  ]
                }
              },
              { $unwind: '$quality' },
              {
                $lookup: {
                  from: 'bindings',
                  as: 'binding',
                  let: { binding_id: '$binding' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$binding_id'] } } }
                  ]
                }
              },
              { $unwind: '$binding' },
              {
                $lookup: {
                  from: 'types',
                  as: 'type',
                  let: { type_id: '$type' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } }
                  ]
                }
              },
              { $unwind: '$type' },
              {
                $lookup: {
                  from: 'sizes',
                  as: 'size',
                  let: { size_id: '$size' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$size_id'] } } }
                  ]
                }
              },
              { $unwind: '$size' }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_images',
            as: 'preview_images',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'reviews',
            as: 'reviews',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $addFields: {
            review_count: { $size: '$reviews' }, // Count of reviews
            rating: { $avg: '$reviews.rating' } // Avg of rating
          }
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category_id: 1,
            short_description: 1,
            details: 1,
            production_time: 1,
            rating: 1,
            pdf_file: 1,
            category: 1,
            prices: 1,
            preview_images: 1,
            paper_size: 1,
            cover_image: 1,
            created_at: 1,
            updated_at: 1,
            reviews: 1,
            review_count: 1,
            tags: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          console.log(result);
          callback(null, {
            message: `Template fetched Successfully`,
            //'data': updatedResult
            data: result
          });
        }
      }
    );
  }

  updateTemplate(data, file, callback) {
    let templateUpdate = {
      category_id: data.category_id ? data.category_id : undefined,
      name: data.name ? data.name : undefined,
      slug: slugify(data.name, { lower: true }),
      short_description: data.short_description
        ? data.short_description
        : undefined,
      details: data.details ? data.details : undefined,
      // 'production_time': data.production_time ? data.production_time : undefined,
      // 'rating': data.rating ? data.rating : undefined,
      featured: data.featured ? data.featured : false,
      paper_size: data.paper_size,
      tags: data.tags,
      updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
    };
    TemplateCollection.findByIdAndUpdate(
      { _id: data.id },
      templateUpdate,
      (err, result) => {
        if (err) {
          callback(err);
        }

        if (result) {
          if (data.prices) {
            TemplatePriceCollection.deleteMany(
              { template_id: data.id },
              (err, result) => {
                if (err) {
                  callback(err);
                }
              }
            );

            // let priceArray = data.price;
            // let sizeArray = data.size;
            // let pagesArray = data.pages;
            // if (priceArray && priceArray.length > 0) {
            //     for (let i = 0; i < priceArray.length; i++) {
            //         TemplatePriceCollection.create({
            //             'template_id': data.id,
            //             'price': priceArray[i],
            //             'size': sizeArray[i],
            //             'pages': pagesArray[i],
            //             'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            //         }, (err, result) => {
            //             if (err) {
            //                 console.log(err);
            //             }
            //         });
            //     }
            // }
            let priceArray = data.prices;
            if (priceArray && priceArray.length > 0) {
              for (let i = 0; i < priceArray.length; i++) {
                TemplatePriceCollection.create(
                  {
                    template_id: data.id,
                    type: priceArray[i].type,
                    pages: priceArray[i].pages,
                    quantity: priceArray[i].quantity,
                    quality: priceArray[i].quality,
                    binding: priceArray[i].binding,
                    size: priceArray[i].size,
                    price: priceArray[i].price,
                    weight: priceArray[i].weight,
                    created_at: moment().format('YYYY-MM-DD HH:mm:ss')
                  },
                  (err, result) => {
                    if (err) {
                      console.log(err);
                    }
                  }
                );
              }
            }
          }

          TemplateCollection.findOne(
            { _id: data.id },
            (err, templateResult) => {
              if (err) {
                callback(err);
              }
              callback(null, {
                message: 'Template updated successfully.',
                data: templateResult
              });
            }
          );

          // if(file.length==0) {
          //     TemplateCollection.findOne({ _id: data.id }, (err, templateResult) => {
          //         if (err) {
          //             callback(err);
          //         }
          //         callback(null, {
          //             message: 'Template updated successfully.',
          //             data: templateResult
          //         });
          //     });
          // } else {

          //     this.upload.uploadImage('template', file, (err, res) => {
          //         if (err) {
          //             return callback(err);
          //         }
          //         let template_img = res.Location;

          //         let templateImgUpdate = {
          //             'image': template_img,
          //             'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
          //         };

          //         TemplateCollection.findByIdAndUpdate({ "_id": data.id },templateImgUpdate, (err, result) => {
          //             if (err) {
          //                 callback(err);
          //             }

          //             TemplateCollection.findOne({ _id: data.id }, (err, templateResult) => {
          //                 if (err) {
          //                     callback(err);
          //                 }
          //                 callback(null, {
          //                     message: 'Template updated successfully.',
          //                     data: templateResult
          //                 });
          //             });
          //         });
          //     });

          // }

          // this.upload.uploadImage('template', file, (err, res) => {
          //     if (err) {
          //         return callback(err);
          //     }

          // });
        }
      }
    );
  }

  deleteTemplate(data, callback) {
    TemplateCollection.deleteOne({ _id: data.id }, (err, result) => {
      if (err) {
        callback(err);
      }

      if (result) {
        TemplatePriceCollection.deleteMany(
          { template_id: data.id },
          (err, result) => {
            if (err) {
              callback(err);
            }
          }
        );

        TemplateImagesCollection.deleteMany(
          { template_id: data.id },
          (err, result) => {
            if (err) {
              callback(err);
            }
          }
        );

        return callback(null, {
          message: 'Template deleted successfully.'
        });
      }
    });
  }

  createTemplate(data, callback) {
    let newTemplateData = new TemplateCollection({
      category_id: data.category_id ? data.category_id : undefined,
      name: data.name ? data.name : undefined,
      slug: slugify(data.name, { lower: true }),
      short_description: data.short_description
        ? data.short_description
        : undefined,
      details: data.details ? data.details : undefined,
      //'production_time': data.production_time ? data.production_time : undefined,
      //'rating': data.rating ? data.rating : undefined,
      featured: data.featured ? data.featured : false,
      paper_size: data.paper_size,
      tags: data.tags,
      created_at: moment().format('YYYY-MM-DD HH:mm:ss')
    });
    newTemplateData.save((err, result) => {
      if (err) {
        return callback(err);
      }

      let priceArray = data.prices;
      if (priceArray && priceArray.length > 0) {
        for (let i = 0; i < priceArray.length; i++) {
          TemplatePriceCollection.create(
            {
              template_id: newTemplateData._id,
              type: priceArray[i].type,
              pages: priceArray[i].pages,
              quantity: priceArray[i].quantity,
              quality: priceArray[i].quality,
              binding: priceArray[i].binding,
              size: priceArray[i].size,
              price: priceArray[i].price,
              weight: priceArray[i].weight,
              created_at: moment().format('YYYY-MM-DD HH:mm:ss')
            },
            (err, result) => {
              if (err) {
                console.log(err);
              }
            }
          );
        }
      }

      return callback(null, {
        message: 'Template created successfully.',
        data: result
      });
    });
  }

  uploadTemplatePdfFile(id, file, callback) {
    TemplateCollection.findOne({ _id: id }, (err, templateResult) => {
      if (err) {
        callback(err);
      }

      if (templateResult) {
        this.upload.uploadImage('template', file, (err, res) => {
          if (err) {
            return callback(err);
          }
          console.log(res);
          let template_pdf = res.Location;

          let templatePdfData = {
            // 'pdf_file': template_pdf,
            pdf_file: template_pdf.split('.com/')[1],
            updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
          };
          TemplateCollection.findByIdAndUpdate(
            { _id: id },
            templatePdfData,
            { new: true },
            (err, result) => {
              if (err) {
                callback(err);
              }

              callback(null, {
                message: 'Template Pdf file uploaded successfully.',
                data: result
              });
            }
          );
        });
      } else {
        callback(null, {
          message: 'No Template exists.'
        });
      }
    });
  }

  uploadTemplatePreviewImages(id, files, callback) {
    TemplateCollection.findOne({ _id: id }, (err, templateResult) => {
      if (err) {
        callback(err);
      }

      if (templateResult) {
        this.upload.uploadMultipleImage('templateimages', files, (err, res) => {
          if (err) {
            return callback(err);
          }
          console.log(res);

          let files = [];
          for (let i = 0; i < res.length; i++) {
            let filename = res[i].Location;
            files.push({
              template_id: mongoose.Types.ObjectId(id),
              image: filename.split('.com/')[1],
              created_at: moment().format('YYYY-MM-DD HH:mm:ss')
            });
          }

          TemplateImagesCollection.insertMany(files, (err, fileResult) => {
            if (err) {
              return callback(err);
            }
            callback(null, { data: fileResult });
          });
        });
      } else {
        callback(null, {
          message: 'No Template exists.'
        });
      }
    });
  }

  deleteTemplatePreviewImage(data, callback) {
    TemplateImagesCollection.findOne({ _id: data.id }, (err, templateImg) => {
      if (err) {
        callback(err);
      }

      if (templateImg) {
        TemplateImagesCollection.deleteOne({ _id: data.id }, (err, result) => {
          if (err) {
            callback(err);
          }

          if (result) {
            return callback(null, {
              message: 'Template Preview Image deleted successfully.'
            });
          }
        });
      } else {
        return callback({
          message: 'Template Preview Image does not exists.'
        });
      }
    });
  }

  getTemplateByCategory(category_id, callback) {
    // const getSigned = (icon_image, callb) => {
    //     this.upload.getSignedUrl(icon_image, (url) => {
    //         callb(url);
    //     })
    // };
    TemplateCollection.aggregate(
      [
        {
          $match: {
            $and: [{ category_id: mongoose.Types.ObjectId(category_id) }]
          }
        },

        {
          $lookup: {
            from: 'categories',
            as: 'category',
            let: { category_id: '$category_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_prices',
            as: 'prices',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } },
              {
                $lookup: {
                  from: 'pages',
                  as: 'pages',
                  let: { page_id: '$pages' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } }
                  ]
                }
              },
              { $unwind: '$pages' },
              {
                $lookup: {
                  from: 'quantities',
                  as: 'quantity',
                  let: { quantity_id: '$quantity' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } } }
                  ]
                }
              },
              { $unwind: '$quantity' },
              {
                $lookup: {
                  from: 'qualities',
                  as: 'quality',
                  let: { quality_id: '$quality' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quality_id'] } } }
                  ]
                }
              },
              { $unwind: '$quality' },
              {
                $lookup: {
                  from: 'bindings',
                  as: 'binding',
                  let: { binding_id: '$binding' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$binding_id'] } } }
                  ]
                }
              },
              { $unwind: '$binding' },
              {
                $lookup: {
                  from: 'types',
                  as: 'type',
                  let: { type_id: '$type' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } }
                  ]
                }
              },
              { $unwind: '$type' },
              {
                $lookup: {
                  from: 'sizes',
                  as: 'size',
                  let: { size_id: '$size' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$size_id'] } } }
                  ]
                }
              },
              { $unwind: '$size' }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_images',
            as: 'preview_images',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'reviews',
            as: 'reviews',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $addFields: {
            review_count: { $size: '$reviews' }, // Count of reviews
            rating: { $avg: '$reviews.rating' } // Avg of rating
          }
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category_id: 1,
            short_description: 1,
            details: 1,
            production_time: 1,
            rating: 1,
            featured: 1,
            pdf_file: 1,
            category: 1,
            prices: 1,
            preview_images: 1,
            created_at: 1,
            updated_at: 1,
            reviews: 1,
            review_count: 1,
            tags: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          // result.__v = undefined;
          // const updatedResult = [ ...result ];
          //     console.log(updatedResult);
          //     result.map((r, index) => {
          //         r.preview_images?.map((pi,jIndex) => {
          //             getSigned(pi.image, (url) => {
          //                 updatedResult[index].preview_images[jIndex].image = url;
          //             });
          //         })

          //         getSigned(r.pdf_file, (url) => {
          //             updatedResult[index].pdf_file = url;
          //         });

          //     })
          callback(null, {
            message: `Templates fetched Successfully`,
            //'data': updatedResult
            data: result
          });
        }
      }
    );
  }

  getFeaturedTemplates(callback) {
    // const getSigned = (icon_image, callb) => {
    //     this.upload.getSignedUrl(icon_image, (url) => {
    //         callb(url);
    //     })
    // };
    TemplateCollection.aggregate(
      [
        {
          $match: {
            $and: [{ featured: true }]
          }
        },

        {
          $lookup: {
            from: 'categories',
            as: 'category',
            let: { category_id: '$category_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_prices',
            as: 'prices',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } },
              {
                $lookup: {
                  from: 'pages',
                  as: 'pages',
                  let: { page_id: '$pages' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } }
                  ]
                }
              },
              { $unwind: '$pages' },
              {
                $lookup: {
                  from: 'quantities',
                  as: 'quantity',
                  let: { quantity_id: '$quantity' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } } }
                  ]
                }
              },
              { $unwind: '$quantity' },
              {
                $lookup: {
                  from: 'qualities',
                  as: 'quality',
                  let: { quality_id: '$quality' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quality_id'] } } }
                  ]
                }
              },
              { $unwind: '$quality' },
              {
                $lookup: {
                  from: 'bindings',
                  as: 'binding',
                  let: { binding_id: '$binding' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$binding_id'] } } }
                  ]
                }
              },
              { $unwind: '$binding' },
              {
                $lookup: {
                  from: 'types',
                  as: 'type',
                  let: { type_id: '$type' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } }
                  ]
                }
              },
              { $unwind: '$type' },
              {
                $lookup: {
                  from: 'sizes',
                  as: 'size',
                  let: { size_id: '$size' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$size_id'] } } }
                  ]
                }
              },
              { $unwind: '$size' }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_images',
            as: 'preview_images',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'reviews',
            as: 'reviews',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $addFields: {
            review_count: { $size: '$reviews' }, // Count of reviews
            rating: { $avg: '$reviews.rating' } // Avg of rating
          }
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category_id: 1,
            short_description: 1,
            details: 1,
            production_time: 1,
            rating: 1,
            featured: 1,
            pdf_file: 1,
            category: 1,
            prices: 1,
            preview_images: 1,
            created_at: 1,
            updated_at: 1,
            reviews: 1,
            review_count: 1,
            tags: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          return callback(err);
        }

        if (result) {
          // result.__v = undefined;
          // const updatedResult = [ ...result ];
          //     console.log(updatedResult);
          //     result.map((r, index) => {
          //         r.preview_images?.map((pi,jIndex) => {
          //             getSigned(pi.image, (url) => {
          //                 updatedResult[index].preview_images[jIndex].image = url;
          //             });
          //         })

          //         getSigned(r.pdf_file, (url) => {
          //             updatedResult[index].pdf_file = url;
          //         });

          //     })
          return callback(null, {
            message: `Featured Templates fetched Successfully`,
            //'data': updatedResult
            data: result
          });
        }
      }
    );
  }

  getOneTemplateEachCategory(callback) {
    // const getSigned = (icon_image, callb) => {
    //     this.upload.getSignedUrl(icon_image, (url) => {
    //         callb(url);
    //     })
    // };
    TemplateCollection.aggregate(
      [
        {
          $group: {
            _id: '$category_id',
            result: { $push: '$$ROOT' }
          }
        },

        {
          $replaceRoot: {
            newRoot: { $first: '$result' }
          }
        },

        {
          $lookup: {
            from: 'categories',
            as: 'category',
            let: { category_id: '$category_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_prices',
            as: 'prices',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } },
              {
                $lookup: {
                  from: 'pages',
                  as: 'pages',
                  let: { page_id: '$pages' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } }
                  ]
                }
              },
              { $unwind: '$pages' },
              {
                $lookup: {
                  from: 'quantities',
                  as: 'quantity',
                  let: { quantity_id: '$quantity' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } } }
                  ]
                }
              },
              { $unwind: '$quantity' },
              {
                $lookup: {
                  from: 'qualities',
                  as: 'quality',
                  let: { quality_id: '$quality' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quality_id'] } } }
                  ]
                }
              },
              { $unwind: '$quality' },
              {
                $lookup: {
                  from: 'bindings',
                  as: 'binding',
                  let: { binding_id: '$binding' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$binding_id'] } } }
                  ]
                }
              },
              { $unwind: '$binding' },
              {
                $lookup: {
                  from: 'types',
                  as: 'type',
                  let: { type_id: '$type' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } }
                  ]
                }
              },
              { $unwind: '$type' },
              {
                $lookup: {
                  from: 'sizes',
                  as: 'size',
                  let: { size_id: '$size' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$size_id'] } } }
                  ]
                }
              },
              { $unwind: '$size' }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_images',
            as: 'preview_images',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'reviews',
            as: 'reviews',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $addFields: {
            review_count: { $size: '$reviews' }, // Count of reviews
            rating: { $avg: '$reviews.rating' } // Avg of rating
          }
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category_id: 1,
            short_description: 1,
            details: 1,
            production_time: 1,
            rating: 1,
            featured: 1,
            pdf_file: 1,
            category: 1,
            prices: 1,
            preview_images: 1,
            created_at: 1,
            updated_at: 1,
            reviews: 1,
            review_count: 1,
            tags: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          return callback(err);
        }

        if (result) {
          // result.__v = undefined;
          // const updatedResult = [ ...result ];
          //     console.log(updatedResult);
          //     result.map((r, index) => {
          //         r.preview_images?.map((pi,jIndex) => {
          //             getSigned(pi.image, (url) => {
          //                 updatedResult[index].preview_images[jIndex].image = url;
          //             });
          //         })

          //     })
          return callback(null, {
            message: `Templates fetched Successfully`,
            //'data': updatedResult
            data: result
          });
        }
      }
    );
  }

  getTemplateBySlug(slug, callback) {
    TemplateCollection.aggregate(
      [
        {
          $match: {
            $and: [{ slug: slug }]
          }
        },

        { $set: { category_id: { $toObjectId: '$category_id' } } },
        {
          $lookup: {
            from: 'categories',
            as: 'category',
            let: { category_id: '$category_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_prices',
            as: 'prices',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } },
              {
                $lookup: {
                  from: 'pages',
                  as: 'pages',
                  let: { page_id: '$pages' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } }
                  ]
                }
              },
              { $unwind: '$pages' },
              {
                $lookup: {
                  from: 'quantities',
                  as: 'quantity',
                  let: { quantity_id: '$quantity' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } } }
                  ]
                }
              },
              { $unwind: '$quantity' },
              {
                $lookup: {
                  from: 'qualities',
                  as: 'quality',
                  let: { quality_id: '$quality' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$quality_id'] } } }
                  ]
                }
              },
              { $unwind: '$quality' },
              {
                $lookup: {
                  from: 'bindings',
                  as: 'binding',
                  let: { binding_id: '$binding' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$binding_id'] } } }
                  ]
                }
              },
              { $unwind: '$binding' },
              {
                $lookup: {
                  from: 'types',
                  as: 'type',
                  let: { type_id: '$type' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } }
                  ]
                }
              },
              { $unwind: '$type' },
              {
                $lookup: {
                  from: 'sizes',
                  as: 'size',
                  let: { size_id: '$size' },
                  pipeline: [
                    { $match: { $expr: { $eq: ['$_id', '$$size_id'] } } }
                  ]
                }
              },
              { $unwind: '$size' }
            ]
          }
        },

        {
          $lookup: {
            from: 'template_images',
            as: 'preview_images',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $lookup: {
            from: 'reviews',
            as: 'reviews',
            let: { template_id: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$template_id', '$$template_id'] } } }
            ]
          }
        },

        {
          $addFields: {
            review_count: { $size: '$reviews' }, // Count of reviews
            rating: { $avg: '$reviews.rating' } // Avg of rating
          }
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category_id: 1,
            short_description: 1,
            details: 1,
            production_time: 1,
            rating: 1,
            pdf_file: 1,
            category: 1,
            prices: 1,
            preview_images: 1,
            created_at: 1,
            updated_at: 1,
            reviews: 1,
            review_count: 1,
            tags: 1
          }
        }
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result?.length > 0) {
          callback(null, {
            message: `Template fetched Successfully`,
            data: result
          });
        } else {
          callback({
            message: `Template does not exists!`
          });
        }
      }
    );
  }

  getTemplateByCategorySlug(slug, callback) {
    CategoryCollection.findOne({ slug: slug }, (err, categoryResult) => {
      if (err) {
        callback(err);
      }

      if (categoryResult) {
        TemplateCollection.aggregate(
          [
            {
              $match: {
                $and: [
                  { category_id: mongoose.Types.ObjectId(categoryResult.id) }
                ]
              }
            },

            {
              $lookup: {
                from: 'categories',
                as: 'category',
                let: { category_id: '$category_id' },
                pipeline: [
                  { $match: { $expr: { $eq: ['$_id', '$$category_id'] } } }
                ]
              }
            },

            {
              $lookup: {
                from: 'template_prices',
                as: 'prices',
                let: { template_id: '$_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$template_id', '$$template_id'] }
                    }
                  },
                  {
                    $lookup: {
                      from: 'pages',
                      as: 'pages',
                      let: { page_id: '$pages' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$page_id'] } } }
                      ]
                    }
                  },
                  { $unwind: '$pages' },
                  {
                    $lookup: {
                      from: 'quantities',
                      as: 'quantity',
                      let: { quantity_id: '$quantity' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$quantity_id'] } }
                        }
                      ]
                    }
                  },
                  { $unwind: '$quantity' },
                  {
                    $lookup: {
                      from: 'qualities',
                      as: 'quality',
                      let: { quality_id: '$quality' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$quality_id'] } }
                        }
                      ]
                    }
                  },
                  { $unwind: '$quality' },
                  {
                    $lookup: {
                      from: 'bindings',
                      as: 'binding',
                      let: { binding_id: '$binding' },
                      pipeline: [
                        {
                          $match: { $expr: { $eq: ['$_id', '$$binding_id'] } }
                        }
                      ]
                    }
                  },
                  { $unwind: '$binding' },
                  {
                    $lookup: {
                      from: 'types',
                      as: 'type',
                      let: { type_id: '$type' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$type_id'] } } }
                      ]
                    }
                  },
                  { $unwind: '$type' },
                  {
                    $lookup: {
                      from: 'sizes',
                      as: 'size',
                      let: { size_id: '$size' },
                      pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$size_id'] } } }
                      ]
                    }
                  },
                  { $unwind: '$size' }
                ]
              }
            },

            {
              $lookup: {
                from: 'template_images',
                as: 'preview_images',
                let: { template_id: '$_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$template_id', '$$template_id'] }
                    }
                  }
                ]
              }
            },

            {
              $lookup: {
                from: 'reviews',
                as: 'reviews',
                let: { template_id: '$_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$template_id', '$$template_id'] }
                    }
                  }
                ]
              }
            },

            {
              $addFields: {
                review_count: { $size: '$reviews' }, // Count of reviews
                rating: { $avg: '$reviews.rating' } // Avg of rating
              }
            },

            {
              $project: {
                _id: 1,
                name: 1,
                slug: 1,
                category_id: 1,
                short_description: 1,
                details: 1,
                production_time: 1,
                rating: 1,
                featured: 1,
                pdf_file: 1,
                category: 1,
                prices: 1,
                preview_images: 1,
                cover_image: 1,
                created_at: 1,
                updated_at: 1,
                reviews: 1,
                review_count: 1,
                tags: 1
              }
            }
          ],
          function (err, result) {
            if (err) {
              callback(err);
            }

            if (result) {
              callback(null, {
                message: `Templates fetched Successfully`,
                //'data': updatedResult
                data: result
              });
            }
          }
        );
      } else {
        return callback({ message: 'No Category Found' });
      }
    });
  }

  uploadTemplateCoverImage(id, file, callback) {
    TemplateCollection.findOne({ _id: id }, (err, templateResult) => {
      if (err) {
        callback(err);
      }

      if (templateResult) {
        this.upload.uploadImage('template', file, (err, res) => {
          if (err) {
            return callback(err);
          }

          let template_cover_img = res.Location;

          let templateCoverImgData = {
            cover_image: template_cover_img.split('.com/')[1],
            updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
          };
          TemplateCollection.findByIdAndUpdate(
            { _id: id },
            templateCoverImgData,
            { new: true },
            (err, result) => {
              if (err) {
                callback(err);
              }

              callback(null, {
                message: 'Template Cover Image uploaded successfully.',
                data: result
              });
            }
          );
        });
      } else {
        callback(null, {
          message: 'No Template exists.'
        });
      }
    });
  }

  deleteTemplateCoverImage(data, callback) {
    TemplateCollection.findOne({ _id: data.id }, (err, templateResult) => {
      if (err) {
        callback(err);
      }

      if (templateResult) {
        let templateCoverImgData = {
          cover_image: '',
          updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
        };
        TemplateCollection.findByIdAndUpdate(
          { _id: data.id },
          templateCoverImgData,
          { new: true },
          (err, result) => {
            if (err) {
              callback(err);
            }

            callback(null, {
              message: 'Template Cover Image deleted successfully.',
              data: result
            });
          }
        );
      } else {
        callback(null, {
          message: 'No Template exists.'
        });
      }
    });
  }
}

module.exports = TemplateModel;
