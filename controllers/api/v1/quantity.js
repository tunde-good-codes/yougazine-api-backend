'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const QuantityModel = require('./../../../models/api/v1/quantity');

class QuantityController {
    
    constructor() {
        this.getQuantity= this.getQuantity.bind(this);
        this.getAllQuantity = this.getAllQuantity.bind(this);
        this.updateQuantity = this.updateQuantity.bind(this);
        this.deleteQuantity = this.deleteQuantity.bind(this);
        this.createQuantity = this.createQuantity.bind(this);
        this.quantity = new QuantityModel();
    }

    /**
     * Get Quantity
     * @param req
     * @param res
     */
    getQuantity(req, res) {
        let response = new Response(req, res);
        
            this.quantity.getQuantity(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllQuantity(req, res) {
        let response = new Response(req, res);
        this.quantity.getAllQuantity((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Quantity
     * @param req
     * @param res
     */
    updateQuantity(req, res) {
        let response = new Response(req, res);
        this.quantity.updateQuantity(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Quantity
     * @param req
     * @param res
     */
    deleteQuantity(req, res) {
        let response = new Response(req, res);
        this.quantity.deleteQuantity(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Quantity
     * @param req
     * @param res
     */
    createQuantity(req, res) {
        let response = new Response(req, res);
        this.quantity.createQuantity(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = QuantityController;
