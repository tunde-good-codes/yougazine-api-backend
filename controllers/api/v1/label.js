'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const LabelModel = require('./../../../models/api/v1/label');

class LabelController {
    /**
     * User API Middleares
     */
    constructor() {
        this.addLabel = this.addLabel.bind(this);
        this.label = new LabelModel();
    }

    /**
     * Add Label
     * @param req
     * @param res
     */
    addLabel(req, res) {
        let response = new Response(req, res);
        this.label.addLabel(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = LabelController;
