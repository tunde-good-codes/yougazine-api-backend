"use strict";

const ShareDesignModel = require("../../../models/api/v1/share-design");
const { Response, HttpCodes } = require("./../../../helpers/response");

class ShareDesignController {
  constructor() {
    this.shareDesignModel = new ShareDesignModel();
    this.uploadDesign = this.uploadDesign.bind(this);
    this.updateDesignDetails = this.updateDesignDetails.bind(this);
    this.unPublishDesign = this.unPublishDesign.bind(this);
    this.getDesign = this.getDesign.bind(this);
    this.getAllDesignsByUserId = this.getAllDesignsByUserId.bind(this);
    this.getDesignByUserId = this.getDesignByUserId.bind(this);
    this.deleteDesign = this.deleteDesign.bind(this);
    this.getPublicDesigns = this.getPublicDesigns.bind(this);
    this.addComment = this.addComment.bind(this);
    this.getComments = this.getComments.bind(this);
  }

  /**
   * Get Design
   * @param req
   * @param res
   */
  async getDesign(req, res) {
    let response = new Response(req, res);
    try {
      const result = await this.shareDesignModel.getDesign(req.params.id);
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Design retrieved successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("getDesign", error.message)
        .send();
    }
  }

  /**
   * Get Design
   * @param req
   * @param res
   */
  async getPublicDesigns(req, res) {
    let response = new Response(req, res);
    try {
      const result = await this.shareDesignModel.getPublicDesigns();
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Designs retrieved successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("get public designs", error.message)
        .send();
    }
  }

  /**
   * Get All By USERID Design
   * @param req
   * @param res
   */
  async getAllDesignsByUserId(req, res) {
    let response = new Response(req, res);

    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    try {
      const result = await this.shareDesignModel.getAllDesignsByUserId(
        userId,
        page,
        limit
      );
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Design retrieved successfully")
        .success(true)
        .send();
    } catch (error) {
      console.log(error.message, "message");
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("getDesign", error.message)
        .send();
    }
  }

  /**
   * Get All By USERID Design
   * @param req
   * @param res
   */
  async getDesignByUserId(req, res) {
    let response = new Response(req, res);

    const userId = req.user.id;

    try {
      const result = await this.shareDesignModel.getDesignByUserId(
        userId,
        req.params.id
      );
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Design retrieved successfully")
        .success(true)
        .send();
    } catch (error) {
      console.log(error.message, "message");
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("getDesign", error.message)
        .send();
    }
  }
  /**
   * Upload Design
   * @param req
   * @param res
   */
  async uploadDesign(req, res) {
    let response = new Response(req, res);

    try {
      const result = await this.shareDesignModel.uploadDesign(
        req.files,
        req.user.id
      );
      response
        .status(HttpCodes.CREATED)
        .data(result)
        .message("Design uploaded successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("uploadDesign", error.message)
        .send();
    }
  }
  /**
   * Update Design
   * @param req
   * @param res
   */
  async updateDesignDetails(req, res) {
    let response = new Response(req, res);

    try {
      const result = await this.shareDesignModel.updateDesignDetails(
        req.params.id,
        req.body
      );
      response
        .status(HttpCodes.CREATED)
        .data(result)
        .message("Design updated successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("updateDesignDetails", error.message)
        .send();
    }
  }

  /**
   * UNPUBLISH DESIGN
   * @param req
   * @param res
   */
  async unPublishDesign(req, res) {
    let response = new Response(req, res);

    try {
      const result = await this.shareDesignModel.unPublishDesign(req.params.id);
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Design has been unpublished successfully ")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("unPublishDesign", error.message)
        .send();
    }
  }

  /**
   * Delete Design
   * @param req
   * @param res
   */
  async deleteDesign(req, res) {
    let response = new Response(req, res);
    try {
      const result = await this.shareDesignModel.deleteDesign(req.params.id);
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Design deleted successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("deleteDesign", error.message)
        .send();
    }
  }

  /**
   * Add Comment
   * @param req
   * @param res
   */
  async addComment(req, res) {
    let response = new Response(req, res);

    try {
      const { designId } = req.params;
      const { text } = req.body;
      const userId = req.user.id;

      const result = await this.shareDesignModel.addComment(
        designId,
        userId,
        text
      );
      response
        .status(HttpCodes.CREATED)
        .data(result)
        .message("Comment added successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("addComment", error.message)
        .send();
    }
  }

  /**
   * Get Comments
   * @param req
   * @param res
   */
  async getComments(req, res) {
    let response = new Response(req, res);
    try {
      const { designId } = req.params;
      const result = await this.shareDesignModel.getComments(designId);
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Comments retrieved successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("getComments", error.message)
        .send();
    }
  }
}

module.exports = ShareDesignController;
