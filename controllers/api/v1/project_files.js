'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ProjectFilesModel = require('./../../../models/api/v1/project_files');

class ProjectFilesController {
    /**
     * Faq API Middleares
     */
    constructor() {
        this.createProjectFiles = this.createProjectFiles.bind(this);
        this.getProjectFiles = this.getProjectFiles.bind(this);
        this.getAllProjectFiles = this.getAllProjectFiles.bind(this);
        this.deleteProjectFile = this.deleteProjectFile.bind(this);
        this.getProjectFolderData = this.getProjectFolderData.bind(this);
        this.projectfiles = new ProjectFilesModel();
    }

    /**
     * New Project Files
     * @param req
     * @param res
     */
    createProjectFiles(req, res) {
        //console.log(req.user)
       
        let response = new Response(req, res);
        this.projectfiles.createProjectFiles(req.user,req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Project Files
     * @param req
     * @param res
     */
    getProjectFiles(req, res) {
        let response = new Response(req, res);
            this.projectfiles.getProjectFiles(req.user, req.params.projectfolder_id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllProjectFiles(req, res) {
        let response = new Response(req, res);
        this.projectfiles.getAllProjectFiles(req.user, req.params.project_id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

   
    /**
     * Delete Project File
     * @param req
     * @param res
     */
    deleteProjectFile(req, res) {
        let response = new Response(req, res);
        this.projectfiles.deleteProjectFile(req.user, req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Project Folder Data
     * @param req
     * @param res
     */
    getProjectFolderData(req, res) {
        let response = new Response(req, res);
            this.projectfiles.getProjectFolderData(req.user, req.params.projectfolder_id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    
}

module.exports = ProjectFilesController;
