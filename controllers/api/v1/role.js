'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const RoleModel = require('./../../../models/api/v1/role');

class RoleController {
    /**
     * User API Middleares
     */
    constructor() {
        this.getRole = this.getRole.bind(this);
        this.getAllRole = this.getAllRole.bind(this);
        this.updateRole = this.updateRole.bind(this);
        this.deleteRole = this.deleteRole.bind(this);
        this.createRole = this.createRole.bind(this);
        this.role = new RoleModel();
    }

    /**
     * Get User
     * @param req
     * @param res
     */
    getRole(req, res) {
        let response = new Response(req, res);
        
            this.role.getRole(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllRole(req, res) {
        let response = new Response(req, res);
        this.role.getAllRole(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update User
     * @param req
     * @param res
     */
    updateRole(req, res) {
        let response = new Response(req, res);
        this.role.updateRole(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete User
     * @param req
     * @param res
     */
    deleteRole(req, res) {
        let response = new Response(req, res);
        this.role.deleteRole(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Signups
     * @param req
     * @param res
     */
    createRole(req, res) {
        let response = new Response(req, res);
        this.role.createRole(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = RoleController;
