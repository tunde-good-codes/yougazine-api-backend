"use strict";
const { Response, HttpCodes } = require("./../../../helpers/response");
const TemplateModel = require("./../../../models/api/v1/template");

class TemplateController {
  constructor() {
    this.getTemplate = this.getTemplate.bind(this);
    this.getAllTemplate = this.getAllTemplate.bind(this);
    this.updateTemplate = this.updateTemplate.bind(this);
    this.deleteTemplate = this.deleteTemplate.bind(this);
    this.createTemplate = this.createTemplate.bind(this);
    this.uploadTemplatePdfFile = this.uploadTemplatePdfFile.bind(this);
    this.uploadTemplatePreviewImages =
      this.uploadTemplatePreviewImages.bind(this);
    this.deleteTemplatePreviewImage =
      this.deleteTemplatePreviewImage.bind(this);
    this.getTemplateByCategory = this.getTemplateByCategory.bind(this);
    this.getFeaturedTemplates = this.getFeaturedTemplates.bind(this);
    this.getOneTemplateEachCategory =
      this.getOneTemplateEachCategory.bind(this);
    this.getTemplateBySlug = this.getTemplateBySlug.bind(this);
    this.getTemplateByCategorySlug = this.getTemplateByCategorySlug.bind(this);
    this.uploadTemplateCoverImage = this.uploadTemplateCoverImage.bind(this);
    this.deleteTemplateCoverImage = this.deleteTemplateCoverImage.bind(this);
    this.template = new TemplateModel();
  }

  /**
   * Get Template
   * @param req
   * @param res
   */
  getTemplate(req, res) {
    let response = new Response(req, res);
    console.log(req.body.id);
    this.template.getTemplate(req.params.id, (error, result) => {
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

  getTemplateBySlug(req, res) {
    let response = new Response(req, res);
    this.template.getTemplateBySlug(req.params.slug, (error, result) => {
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

  getAllTemplate(req, res) {
    let response = new Response(req, res);
    this.template.getAllTemplate(req.body, (error, result) => {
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
   * Update Template
   * @param req
   * @param res
   */
  updateTemplate(req, res) {
    let response = new Response(req, res);
    this.template.updateTemplate(req.body, req.files, (error, result) => {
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
   * Delete Template
   * @param req
   * @param res
   */
  deleteTemplate(req, res) {
    let response = new Response(req, res);
    this.template.deleteTemplate(req.params, (error, result) => {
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
   * New Template
   * @param req
   * @param res
   */
  createTemplate(req, res) {
    let response = new Response(req, res);
    this.template.createTemplate(req.body, (error, result) => {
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
    //res.send(req.body);
  }

  uploadTemplatePdfFile(req, res) {
    let response = new Response(req, res);
    this.template.uploadTemplatePdfFile(
      req.body.id,
      req.files,
      (error, result) => {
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
      }
    );
  }

  uploadTemplatePreviewImages(req, res) {
    let response = new Response(req, res);
    this.template.uploadTemplatePreviewImages(
      req.body.id,
      req.files,
      (error, result) => {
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
      }
    );
  }

  /**
   * Delete Template Preview Image
   * @param req
   * @param res
   */
  deleteTemplatePreviewImage(req, res) {
    let response = new Response(req, res);

    this.template.deleteTemplatePreviewImage(req.params, (error, result) => {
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
   * Get Templates by Category
   * @param req
   * @param res
   */
  getTemplateByCategory(req, res) {
    let response = new Response(req, res);
    console.log(req.body.id);
    this.template.getTemplateByCategory(
      req.params.category_id,
      (error, result) => {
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
      }
    );
  }

  /**
   * Get Featured Templates
   * @param req
   * @param res
   */
  getFeaturedTemplates(req, res) {
    let response = new Response(req, res);
    console.log(req.body.id);
    this.template.getFeaturedTemplates((error, result) => {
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
   * Get One Template for each category
   * @param req
   * @param res
   */
  getOneTemplateEachCategory(req, res) {
    let response = new Response(req, res);
    console.log(req.body.id);
    this.template.getOneTemplateEachCategory((error, result) => {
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
   * Get Templates by Category slug
   * @param req
   * @param res
   */
  getTemplateByCategorySlug(req, res) {
    let response = new Response(req, res);
    this.template.getTemplateByCategorySlug(
      req.params.slug,
      (error, result) => {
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
      }
    );
  }

  /**
   * Upload Template Cover Image
   * @param req
   * @param res
   */
  uploadTemplateCoverImage(req, res) {
    let response = new Response(req, res);
    this.template.uploadTemplateCoverImage(
      req.body.id,
      req.files,
      (error, result) => {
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
      }
    );
  }

  /**
   * Delete Template Cover Image
   * @param req
   * @param res
   */
  deleteTemplateCoverImage(req, res) {
    let response = new Response(req, res);
    this.template.deleteTemplateCoverImage(req.params, (error, result) => {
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

module.exports = TemplateController;
