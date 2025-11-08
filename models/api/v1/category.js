"use strict";
const CategoryCollection = require("../../../collections/category");
const TemplateCollection = require("../../../collections/template");
const UploadModel = require("./upload");
const mongoose = require("mongoose");
const moment = require("moment");

class CategoryModel {
  constructor() {
    this.upload = new UploadModel();
  }

  getAllCategory(user, callback) {
    // const getSigned = (icon_image, callb) => {
    //     this.upload.getSignedUrl(icon_image, (url) => {
    //         callb(url);
    //     })
    // };
    CategoryCollection.aggregate(
      [
        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            subtitle: 1,
            description: 1,
            icon_image: 1,
            created_at: 1,
            updated_at: 1,
          },
        },
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          callback(null, {
            message: "All Categories fetched successfully",
            // 'data': updatedResult
            data: result,
          });
        }
      }
    );
  }

  getCategory(id, callback) {
    CategoryCollection.aggregate(
      [
        {
          $match: {
            $and: [{ _id: mongoose.Types.ObjectId(id) }],
          },
        },

        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            subtitle: 1,
            description: 1,
            icon_image: 1,
            created_at: 1,
            updated_at: 1,
          },
        },
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          // result.__v = undefined;
          // const updatedResult = [ ...result ];
          // console.log(updatedResult);
          // result.map((r, index) => {
          //     getSigned(r.icon_image, (url) => {
          //         updatedResult[index].icon_image = url;
          //     });
          // })
          callback(null, {
            message: `Category fetched Successfully`,
            //'data': updatedResult
            data: result,
          });
        }
      }
    );
  }

  updateCategory(data, callback) {
    let categoryUpdate = {
      name: data.name ? data.name : undefined,
      slug: data.slug ? data.slug : undefined,
      subtitle: data.subtitle,
      description: data.description,
      updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
    };
    CategoryCollection.findByIdAndUpdate(
      { _id: data.id },
      categoryUpdate,
      (err, result) => {
        if (err) {
          callback(err);
        }

        if (result) {
          CategoryCollection.findOne(
            { _id: data.id },
            (err, categoryResult) => {
              if (err) {
                callback(err);
              }
              callback(null, {
                message: "Category updated successfully.",
                data: categoryResult,
              });
            }
          );
        }
      }
    );
  }

  deleteCategory(data, callback) {
    TemplateCollection.findOne(
      { category_id: data.id },
      (err, templateResult) => {
        if (err) {
          callback(err);
        }
        if (templateResult) {
          callback(null, {
            message: "Template data exists, can not delete category",
            //data: templateResult
          });
        } else {
          CategoryCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
              callback(err);
            }

            if (result) {
              return callback(null, {
                message: "Category deleted successfully.",
              });
            }
          });
        }
      }
    );
  }

  createCategory(data, callback) {
    let newCategoryData = new CategoryCollection({
      name: data.name ? data.name : undefined,
      slug: data.slug ? data.slug : undefined,
      subtitle: data.subtitle,
      description: data.description,
      created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
    });
    newCategoryData.save((err, result) => {
      if (err) {
        callback(err);
      }
      callback(null, {
        message: "Category created successfully.",
        data: result,
      });
    });
  }

  uploadCategoryImage(data, file, callback) {
    CategoryCollection.findOne({ _id: data.id }, (err, catResult) => {
      if (err) {
        callback(err);
      }

      if (catResult) {
        this.upload.uploadImage("category", file, (err, res) => {
          if (err) {
            return callback(err);
          }
          let icon_img = res.Location;

          let categoryImgUpdate = {
            icon_image: icon_img.split(".com/")[1],
            updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
          };

          CategoryCollection.findByIdAndUpdate(
            { _id: data.id },
            categoryImgUpdate,
            (err, result) => {
              if (err) {
                callback(err);
              }

              return callback(null, {
                message: "Category Image uploaded successfully.",
                data: result,
              });
            }
          );
        });
      } else {
        callback(null, {
          message: "No Category exists.",
        });
      }
    });
  }
}

module.exports = CategoryModel;
