'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const PromoCodeModel = require('./../../../models/api/v1/promo_codes');

class PromoCodeController {
    
    constructor() {
        this.createPromoCode = this.createPromoCode.bind(this);
        this.getPromoCode = this.getPromoCode.bind(this);
        this.getAllPromoCode = this.getAllPromoCode.bind(this);
        this.updatePromoCode = this.updatePromoCode.bind(this);
        this.deletePromoCode = this.deletePromoCode.bind(this);
        this.promocode = new PromoCodeModel();
    }

    /**
     * New PromoCode
     * @param req
     * @param res
     */
    createPromoCode(req, res) {
        let response = new Response(req, res);
        this.promocode.createPromoCode(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get PromoCode
     * @param req
     * @param res
     */
    getPromoCode(req, res) {
        let response = new Response(req, res);
        
            this.promocode.getPromoCode(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllPromoCode(req, res) {
        let response = new Response(req, res);
        this.promocode.getAllPromoCode(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update PromoCode
     * @param req
     * @param res
     */
    updatePromoCode(req, res) {
        let response = new Response(req, res);
        this.promocode.updatePromoCode(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete PromoCode
     * @param req
     * @param res
     */
    deletePromoCode(req, res) {
        let response = new Response(req, res);
        this.promocode.deletePromoCode(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = PromoCodeController;
