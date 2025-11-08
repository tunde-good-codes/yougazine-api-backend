'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const TemplateFolderModel = require('./../../../models/api/v1/template_folder');

class TemplateFolderController {
    
    constructor() {
        this.createTemplateFolder = this.createTemplateFolder.bind(this);
        this.getTemplateFolder = this.getTemplateFolder.bind(this);
        this.getAllTemplateFolder = this.getAllTemplateFolder.bind(this);
        this.deleteTemplateFolder = this.deleteTemplateFolder.bind(this);
        this.updateTemplateFolder = this.updateTemplateFolder.bind(this);
        this.templatefolder = new TemplateFolderModel();
    }

    /**
     * New TemplateFolder
     * @param req
     * @param res
     */
    createTemplateFolder(req, res) {
        let response = new Response(req, res);
        this.templatefolder.createTemplateFolder(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get TemplateFolder
     * @param req
     * @param res
     */
    getTemplateFolder(req, res) {
        let response = new Response(req, res);
        
            this.templatefolder.getTemplateFolder(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllTemplateFolder(req, res) {
        let response = new Response(req, res);
        this.templatefolder.getAllTemplateFolder(req.params.template_id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }    

    updateTemplateFolder(req, res) {
        let response = new Response(req, res);
        this.templatefolder.updateTemplateFolder(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Delete TemplateFolder
     * @param req
     * @param res
     */
    deleteTemplateFolder(req, res) {
        let response = new Response(req, res);
        this.templatefolder.deleteTemplateFolder(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = TemplateFolderController;
