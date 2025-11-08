'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const DashboardModel = require('./../../../models/api/v1/dashboard');

class DashboardController {
    /**
     * User API Middleares
     */
    constructor() {
        this.list = this.list.bind(this);
        this.search = this.search.bind(this);
        this.dashboard = new DashboardModel();
    }

    /**
     * Get List
     * @param req
     * @param res
     */
    list(req, res) {
        let response = new Response(req, res);
        this.dashboard.list(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).subscription(result.subscription).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get search result
     * @param req
     * @param res
     */
    search(req, res) {
        let response = new Response(req, res);
        this.dashboard.search(req.user, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = DashboardController;
