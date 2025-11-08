'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const BindingModel = require('./../../../models/api/v1/binding');

class BindingController {
    
    constructor() {
        this.getBinding= this.getBinding.bind(this);
        this.getAllBinding = this.getAllBinding.bind(this);
        this.updateBinding = this.updateBinding.bind(this);
        this.deleteBinding = this.deleteBinding.bind(this);
        this.createBinding = this.createBinding.bind(this);
        this.binding = new BindingModel();
    }

    /**
     * Get Binding
     * @param req
     * @param res
     */
    getBinding(req, res) {
        let response = new Response(req, res);
        
            this.binding.getBinding(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllBinding(req, res) {
        let response = new Response(req, res);
        this.binding.getAllBinding((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Binding
     * @param req
     * @param res
     */
    updateBinding(req, res) {
        let response = new Response(req, res);
        this.binding.updateBinding(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Binding
     * @param req
     * @param res
     */
    deleteBinding(req, res) {
        let response = new Response(req, res);
        this.binding.deleteBinding(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Binding
     * @param req
     * @param res
     */
    createBinding(req, res) {
        let response = new Response(req, res);
        this.binding.createBinding(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = BindingController;
