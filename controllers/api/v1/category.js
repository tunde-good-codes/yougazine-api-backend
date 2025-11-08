"use strict";
const { Response, HttpCodes } = require("./../../../helpers/response");
const CategoryModel = require("./../../../models/api/v1/category");

class CategoryController {
  /**
   * Faq API Middleares
   */
  constructor() {
    this.getCategory = this.getCategory.bind(this);
    this.getAllCategory = this.getAllCategory.bind(this);
    this.updateCategory = this.updateCategory.bind(this);
    this.deleteCategory = this.deleteCategory.bind(this);
    this.createCategory = this.createCategory.bind(this);
    this.uploadCategoryImage = this.uploadCategoryImage.bind(this);
    this.category = new CategoryModel();
  }

  /**
   * Get Faq
   * @param req
   * @param res
   */
  getCategory(req, res) {
    let response = new Response(req, res);
    this.category.getCategory(req.params.id, (error, result) => {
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

  getAllCategory(req, res) {
    let response = new Response(req, res);
    this.category.getAllCategory(req.user, (error, result) => {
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
   * Update Faq
   * @param req
   * @param res
   */
  updateCategory(req, res) {
    let response = new Response(req, res);

    this.category.updateCategory(req.body, (error, result) => {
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
   * Delete Faq
   * @param req
   * @param res
   */
  deleteCategory(req, res) {
    let response = new Response(req, res);
    this.category.deleteCategory(req.params, (error, result) => {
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
   * New Signups
   * @param req
   * @param res
   */
  createCategory(req, res) {
    let response = new Response(req, res);
    this.category.createCategory(req.body, (error, result) => {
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

  uploadCategoryImage(req, res) {
    let response = new Response(req, res);
    this.category.uploadCategoryImage(req.body, req.files, (error, result) => {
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

module.exports = CategoryController;
