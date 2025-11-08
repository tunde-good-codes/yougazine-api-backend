'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ClientModel = require('./../../../models/api/v1/client');

class ClientController {
    
    constructor() {
        this.createClient = this.createClient.bind(this);
        this.getClient = this.getClient.bind(this);
        this.getAllClient = this.getAllClient.bind(this);
        this.updateClient = this.updateClient.bind(this);
        this.deleteClient = this.deleteClient.bind(this);
       
        this.client = new ClientModel();
    }

     /**
     * New Client
     * @param req
     * @param res
     */
     createClient(req, res) {
        let response = new Response(req, res);
        this.client.createClient(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Client
     * @param req
     * @param res
     */
    getClient(req, res) {
        let response = new Response(req, res);
        
            this.client.getClient(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllClient(req, res) {
        let response = new Response(req, res);
        this.client.getAllClient(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Client
     * @param req
     * @param res
     */
    updateClient(req, res) {
        let response = new Response(req, res);
       
        this.client.updateClient(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Client
     * @param req
     * @param res
     */
    deleteClient(req, res) {
        let response = new Response(req, res);
        this.client.deleteClient(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

   
}

module.exports = ClientController;
