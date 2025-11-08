'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const QualityModel = require('./../../../models/api/v1/quality');

class QualityController {
    
    constructor() {
        this.getQuality= this.getQuality.bind(this);
        this.getAllQuality = this.getAllQuality.bind(this);
        this.updateQuality = this.updateQuality.bind(this);
        this.deleteQuality = this.deleteQuality.bind(this);
        this.createQuality = this.createQuality.bind(this);
        this.quality = new QualityModel();
    }

    /**
     * Get Quality
     * @param req
     * @param res
     */
    getQuality(req, res) {
        let response = new Response(req, res);
        
            this.quality.getQuality(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllQuality(req, res) {
        let response = new Response(req, res);
        this.quality.getAllQuality((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Quality
     * @param req
     * @param res
     */
    updateQuality(req, res) {
        let response = new Response(req, res);
        this.quality.updateQuality(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Quality
     * @param req
     * @param res
     */
    deleteQuality(req, res) {
        let response = new Response(req, res);
        this.quality.deleteQuality(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Quality
     * @param req
     * @param res
     */
    createQuality(req, res) {
        let response = new Response(req, res);
        this.quality.createQuality(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = QualityController;
