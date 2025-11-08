'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const UserModel = require('./../../../models/api/v1/user');

class UserController {
    /**
     * User API Middleares
     */
    constructor() {
        this.getUser = this.getUser.bind(this);
        this.getAllUser = this.getAllUser.bind(this);
        this.updateUser = this.updateUser.bind(this);
        this.deleteUser = this.deleteUser.bind(this);
        this.profileImgUpdate = this.profileImgUpdate.bind(this);
        this.user = new UserModel();
    }

    /**
     * Get User
     * @param req
     * @param res
     */
    getUser(req, res) {
        let response = new Response(req, res);
     
            this.user.getUser(req.user.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllUser(req, res) {
        let response = new Response(req, res);
        this.user.getAllUser(req.user, (error, result) => {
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
    updateUser(req, res) {
        let response = new Response(req, res);
        this.user.updateUser(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    profileImgUpdate(req, res) {
        let response = new Response(req, res);
        this.user.profileImgUpdate(req.user.id, req.files, (error, result) => {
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
    deleteUser(req, res) {
        let response = new Response(req, res);
        this.user.deleteUser(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = UserController;
