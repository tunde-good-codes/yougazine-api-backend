"use strict";

const AdvertsModel = require("../../../models/api/v1/adverts");
const { Response, HttpCodes } = require("../../../helpers/response");

class AdvertController {
  constructor() {
    this.advertsModel = new AdvertsModel();
    this.createAdvert = this.createAdvert.bind(this);
    this.getAlldverts = this.getAlldverts.bind(this);
    this.deleteAdvert = this.deleteAdvert.bind(this);
  }

  /**
   * Get All Adverts
   * @param req
   * @param res
   */
  async getAlldverts(req, res) {
    let response = new Response(req, res);
    try {
      const result = await this.advertsModel.getAllAdverts();
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Ads retrieved successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("getAdverts", error.message)
        .send();
    }
  }

  /**
   * Create Advert
   * @param req
   * @param res
   */
  async createAdvert(req, res) {
    let response = new Response(req, res);

    try {
      const result = await this.advertsModel.createAdvert(req.body, req.files);
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Ads uploaded successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("uploadAdsverts", error.message)
        .send();
    }
  }

  /**
   * Delete Advert
   * @param req
   * @param res
   */
  async deleteAdvert(req, res) {
    let response = new Response(req, res);
    try {
      const result = await this.advertsModel.deleteAdvert(req.params.id);
      response
        .status(HttpCodes.OK)
        .data(result)
        .message("Ads deleted successfully")
        .success(true)
        .send();
    } catch (error) {
      response
        .status(HttpCodes.INTERNAL_SERVER_ERROR)
        .message(error.message)
        .success(false)
        .error("deleteAds", error.message)
        .send();
    }
  }
}

module.exports = AdvertController;
