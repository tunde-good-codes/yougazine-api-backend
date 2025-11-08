'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const FaqModel = require('./../../../models/api/v1/faq');

class FaqController {
    /**
     * Faq API Middleares
     */
    constructor() {
        this.getFaq = this.getFaq.bind(this);
        this.getAllFaq = this.getAllFaq.bind(this);
        this.updateFaq = this.updateFaq.bind(this);
        this.deleteFaq = this.deleteFaq.bind(this);
        this.createFaq = this.createFaq.bind(this);
        this.faq = new FaqModel();
    }

    /**
     * Get Faq
     * @param req
     * @param res
     */
    getFaq(req, res) {
        let response = new Response(req, res);
        
            this.faq.getFaq(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllFaq(req, res) {
        let response = new Response(req, res);
        this.faq.getAllFaq(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Faq
     * @param req
     * @param res
     */
    updateFaq(req, res) {
        let response = new Response(req, res);
        this.faq.updateFaq(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Faq
     * @param req
     * @param res
     */
    deleteFaq(req, res) {
        let response = new Response(req, res);
        this.faq.deleteFaq(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Signups
     * @param req
     * @param res
     */
    createFaq(req, res) {
        let response = new Response(req, res);
        this.faq.createFaq(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = FaqController;
