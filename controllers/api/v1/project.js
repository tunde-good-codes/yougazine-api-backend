'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ProjectModel = require('./../../../models/api/v1/project');

class ProjectController {
    
    constructor() {
        this.createProject = this.createProject.bind(this);
        this.getProject = this.getProject.bind(this);
        this.getAllProject = this.getAllProject.bind(this);
        this.deleteProject = this.deleteProject.bind(this);
        this.updateProject = this.updateProject.bind(this);
        this.submitProject = this.submitProject.bind(this);
        this.getAllProjectsAdmin = this.getAllProjectsAdmin.bind(this);
        this.project = new ProjectModel();
    }

    /**
     * New Project
     * @param req
     * @param res
     */
    createProject(req, res) {
        let response = new Response(req, res);
        this.project.createProject(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Project
     * @param req
     * @param res
     */
    getProject(req, res) {
        let response = new Response(req, res);
        
            this.project.getProject(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllProject(req, res) {
        let response = new Response(req, res);
        this.project.getAllProject(req.user.id,(error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }    

    updateProject(req, res) {
        let response = new Response(req, res);
        this.project.updateProject(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Delete Project
     * @param req
     * @param res
     */
    deleteProject(req, res) {
        let response = new Response(req, res);
        this.project.deleteProject(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Submit Project
     * @param req
     * @param res
     */
    submitProject(req, res) {
        let response = new Response(req, res);
        this.project.submitProject(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    getAllProjectsAdmin(req, res) {
        let response = new Response(req, res);
        this.project.getAllProjectsAdmin((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }    

    
}

module.exports = ProjectController;
