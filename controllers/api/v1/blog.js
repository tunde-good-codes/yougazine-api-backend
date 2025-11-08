"use strict";
const { Response, HttpCodes } = require("./../../../helpers/response");
const BlogModel = require("./../../../models/api/v1/blog");

class BlogController {
  constructor() {
    this.createBlog = this.createBlog.bind(this);
    this.getBlog = this.getBlog.bind(this);
    this.getAllBlog = this.getAllBlog.bind(this);
    this.updateBlog = this.updateBlog.bind(this);
    this.deleteBlog = this.deleteBlog.bind(this);
    this.blog = new BlogModel();
  }

  /**
   * New Blog
   * @param req
   * @param res
   */
  createBlog(req, res) {
    let response = new Response(req, res);
    this.blog.createBlog(req.body, req.files, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  getAllBlog(req, res) {
    let response = new Response(req, res);
    this.blog.getAllBlog((error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  /**
   * Get Blog
   * @param req
   * @param res
   */
  getBlog(req, res) {
    let response = new Response(req, res);
    this.blog.getBlog(req.params.id, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  /**
   * Update Blog
   * @param req
   * @param res
   */
  updateBlog(req, res) {
    let response = new Response(req, res);

    this.blog.updateBlog(req.body, req.files, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }

  /**
   * Delete Blog
   * @param req
   * @param res
   */
  deleteBlog(req, res) {
    let response = new Response(req, res);
    this.blog.deleteBlog(req.params, (error, result) => {
      if (error) {
        response
          .status(HttpCodes.OK)
          .message(error.message)
          .success(false)
          .error(error.field, error.message)
          .send();
      } else {
        response
          .status(HttpCodes.OK)
          .data(result.data)
          .message(result.message)
          .success(true)
          .send();
      }
    });
  }
}

module.exports = BlogController;
