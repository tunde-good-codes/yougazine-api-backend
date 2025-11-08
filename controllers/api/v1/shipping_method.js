'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ShippingMethodModel = require('./../../../models/api/v1/shipping_method');

class ShippingMethodController {
    
    constructor() {
        this.createShippingMethod = this.createShippingMethod.bind(this);
        this.getShippingMethod = this.getShippingMethod.bind(this);
        this.getAllShippingMethod = this.getAllShippingMethod.bind(this);
        this.updateShippingMethod = this.updateShippingMethod.bind(this);
        this.deleteShippingMethod = this.deleteShippingMethod.bind(this);
        this.shippingmethod = new ShippingMethodModel();
    }

    /**
     * New ShippingMethod
     * @param req
     * @param res
     */
    createShippingMethod(req, res) {
        let response = new Response(req, res);
        this.shippingmethod.createShippingMethod(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get ShippingMethod
     * @param req
     * @param res
     */
    getShippingMethod(req, res) {
        let response = new Response(req, res);
        
            this.shippingmethod.getShippingMethod(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllShippingMethod(req, res) {
        let response = new Response(req, res);
        this.shippingmethod.getAllShippingMethod(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update ShippingMethod
     * @param req
     * @param res
     */
    updateShippingMethod(req, res) {
        let response = new Response(req, res);
        this.shippingmethod.updateShippingMethod(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete ShippingMethod
     * @param req
     * @param res
     */
    deleteShippingMethod(req, res) {
        let response = new Response(req, res);
        this.shippingmethod.deleteShippingMethod(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = ShippingMethodController;
