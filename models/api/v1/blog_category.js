"use strict";
const BlogCategoryCollection = require("../../../collections/blog_category");
const BlogCollection = require("../../../collections/blog");
const UploadModel = require("./upload");
const mongoose = require("mongoose");
const moment = require("moment");

class BlogCategoryModel {
  constructor() {
    this.upload = new UploadModel();
  }

  createBlogCategory(data, callback) {
    let newBlogCategoryData = new BlogCategoryCollection({
      name: data.name,
      slug: data.slug,
      created_at: moment().format("YYYY-MM-DD HH:mm:ss"),
    });
    newBlogCategoryData.save((err, result) => {
      if (err) {
        return callback(err);
      }
      callback(null, {
        message: "Blog Category created successfully.",
        data: result,
      });
    });
  }

  getAllBlogCategory(user, callback) {
    BlogCategoryCollection.aggregate(
      [
        {
          $project: { _id: 1, name: 1, slug: 1, created_at: 1, updated_at: 1 },
        },
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          // result.__v = undefined;
          callback(null, {
            message: "All Blog Categories fetched successfully",
            data: result,
          });
        }
      }
    );
  }

  getBlogCategory(id, callback) {
    BlogCategoryCollection.aggregate(
      [
        {
          $match: {
            $and: [{ _id: mongoose.Types.ObjectId(id) }],
          },
        },

        {
          $project: { _id: 1, name: 1, slug: 1, created_at: 1, updated_at: 1 },
        },
      ],
      function (err, result) {
        if (err) {
          callback(err);
        }

        if (result) {
          // result.__v = undefined;
          callback(null, {
            message: `Blog Category fetched Successfully`,
            data: result,
          });
        }
      }
    );
  }

  updateBlogCategory(data, callback) {
    let blogCategoryUpdate = {
      name: data.name ? data.name : undefined,
      slug: data.slug ? data.slug : undefined,
      updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
    };
    BlogCategoryCollection.findByIdAndUpdate(
      { _id: data.id },
      blogCategoryUpdate,
      (err, result) => {
        if (err) {
          callback(err);
        }

        if (result) {
          BlogCategoryCollection.findOne(
            { _id: data.id },
            (err, categoryResult) => {
              if (err) {
                callback(err);
              }
              callback(null, {
                message: "Blog Category updated successfully.",
                data: categoryResult,
              });
            }
          );
        }
      }
    );
  }

  deleteBlogCategory(data, callback) {
    BlogCollection.findOne({ category_id: data.id }, (err, blogResult) => {
      if (err) {
        callback(err);
      }
      if (blogResult) {
        callback(null, {
          message: "Blog data exists, can not delete blog category",
          //data: blogResult
        });
      } else {
        BlogCategoryCollection.deleteOne({ _id: data.id }, (err, result) => {
          if (err) {
            callback(err);
          }

          if (result) {
            return callback(null, {
              message: "Blog Category deleted successfully.",
            });
          }
        });
      }
    });
  }
}

module.exports = BlogCategoryModel;
