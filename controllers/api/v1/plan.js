'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const PlanModel = require('./../../../models/api/v1/plan');

class PlanController {

    constructor() {
        this.planList = this.planList.bind(this);
        this.planAdd = this.planAdd.bind(this);
        this.planGet = this.planGet.bind(this);
        this.planUpdate = this.planUpdate.bind(this);
        this.planDelete = this.planDelete.bind(this);
        this.addSubscription = this.addSubscription.bind(this);
        this.validateReceipt = this.validateReceipt.bind(this);
        this.plan = new PlanModel();
    }

    /**
     * List Plan
     * @param req
     * @param res
     */
    planList(req, res) {
        let response = new Response(req, res);
        this.plan.planList(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Add Plan
     * @param req
     * @param res
     */
    planAdd(req, res) {
        let response = new Response(req, res);
        this.plan.planAdd(req.user, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Plan
     * @param req
     * @param res
     */
    planGet(req, res) {
        let response = new Response(req, res);
        this.plan.planGet(req.params.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Update Plan
     * @param req
     * @param res
     */
    planUpdate(req, res) {
        let response = new Response(req, res);
        this.plan.planUpdate(req.params.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Delete Plan
     * @param req
     * @param res
     */
    planDelete(req, res) {
        let response = new Response(req, res);
        this.plan.planDelete(req.params.id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Add Subscription
     * @param req
     * @param res
     */
    addSubscription(req, res) {
        let response = new Response(req, res);
        this.plan.addSubscription(req.user, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
    
    /**
     * Validate Receipt
     * @param req
     * @param res
     */
    validateReceipt(req, res) {
        let response = new Response(req, res);
        this.plan.validateReceipt(req.user, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = PlanController;
