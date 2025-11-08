'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const TypeModel = require('./../../../models/api/v1/type');

class TypeController {
    
    constructor() {
        this.getType= this.getType.bind(this);
        this.getAllType = this.getAllType.bind(this);
        this.updateType = this.updateType.bind(this);
        this.deleteType = this.deleteType.bind(this);
        this.createType = this.createType.bind(this);
        this.type = new TypeModel();
    }

    /**
     * Get Type
     * @param req
     * @param res
     */
    getType(req, res) {
        let response = new Response(req, res);
        
            this.type.getType(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllType(req, res) {
        let response = new Response(req, res);
        this.type.getAllType((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Type
     * @param req
     * @param res
     */
    updateType(req, res) {
        let response = new Response(req, res);
        this.type.updateType(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Type
     * @param req
     * @param res
     */
    deleteType(req, res) {
        let response = new Response(req, res);
        this.type.deleteType(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Type
     * @param req
     * @param res
     */
    createType(req, res) {
        let response = new Response(req, res);
        this.type.createType(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = TypeController;
