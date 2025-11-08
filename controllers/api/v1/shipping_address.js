'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ShippingAddressModel = require('./../../../models/api/v1/shipping_address');

class ShippingAddressController {
    
    constructor() {
        this.createShippingAddress = this.createShippingAddress.bind(this);
        this.getShippingAddress = this.getShippingAddress.bind(this);
        this.getAllShippingAddress = this.getAllShippingAddress.bind(this);
        this.updateShippingAddress = this.updateShippingAddress.bind(this);
        this.deleteShippingAddress = this.deleteShippingAddress.bind(this);
        this.shippingaddress = new ShippingAddressModel();
    }

    /**
     * New ShippingAddress
     * @param req
     * @param res
     */
    createShippingAddress(req, res) {
        let response = new Response(req, res);
        this.shippingaddress.createShippingAddress(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get ShippingAddress
     * @param req
     * @param res
     */
    getShippingAddress(req, res) {
        let response = new Response(req, res);
        
            this.shippingaddress.getShippingAddress(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllShippingAddress(req, res) {
        let response = new Response(req, res);
        this.shippingaddress.getAllShippingAddress(req.user.id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update ShippingAddress
     * @param req
     * @param res
     */
    updateShippingAddress(req, res) {
        let response = new Response(req, res);
        this.shippingaddress.updateShippingAddress(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete ShippingAddress
     * @param req
     * @param res
     */
    deleteShippingAddress(req, res) {
        let response = new Response(req, res);
        this.shippingaddress.deleteShippingAddress(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = ShippingAddressController;
