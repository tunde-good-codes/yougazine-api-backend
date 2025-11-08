'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ProjectFolderModel = require('./../../../models/api/v1/project_folder');

class ProjectFolderController {
    
    constructor() {
        this.createProjectFolder = this.createProjectFolder.bind(this);
        this.getProjectFolder = this.getProjectFolder.bind(this);
        this.getAllProjectFolder = this.getAllProjectFolder.bind(this);
        this.deleteProjectFolder= this.deleteProjectFolder.bind(this);
        this.submitProjectFolder = this.submitProjectFolder.bind(this);
        this.projectfolder = new ProjectFolderModel();
    }

    /**
     * New Project Folder
     * @param req
     * @param res
     */
    createProjectFolder(req, res) {
        let response = new Response(req, res);
        this.projectfolder.createProjectFolder(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Project Folder
     * @param req
     * @param res
     */
    getProjectFolder(req, res) {
        let response = new Response(req, res);
        
            this.projectfolder.getProjectFolder(req.user.id, req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllProjectFolder(req, res) {
        let response = new Response(req, res);
        this.projectfolder.getAllProjectFolder(req.user.id, req.params.project_id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }    

    
    /**
     * Delete Project Folder
     * @param req
     * @param res
     */
    deleteProjectFolder(req, res) {
        let response = new Response(req, res);
        this.projectfolder.deleteProjectFolder(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Submit Project Folder
     * @param req
     * @param res
     */
    submitProjectFolder(req, res) {
        let response = new Response(req, res);
        this.projectfolder.submitProjectFolder(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = ProjectFolderController;
