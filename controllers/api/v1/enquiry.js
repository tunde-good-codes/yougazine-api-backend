'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const EnquiryModel = require('./../../../models/api/v1/enquiry');

class EnquiryController {
    
    constructor() {
        this.createEnquiry = this.createEnquiry.bind(this);
        this.getEnquiry = this.getEnquiry.bind(this);
        this.getAllEnquiry = this.getAllEnquiry.bind(this);
        this.deleteEnquiry = this.deleteEnquiry.bind(this);
        this.enquiry = new EnquiryModel();
    }

    /**
     * New Enquiry
     * @param req
     * @param res
     */
    createEnquiry(req, res) {
        let response = new Response(req, res);
        this.enquiry.createEnquiry(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Enquiry
     * @param req
     * @param res
     */
    getEnquiry(req, res) {
        let response = new Response(req, res);
        
            this.enquiry.getEnquiry(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllEnquiry(req, res) {
        let response = new Response(req, res);
        this.enquiry.getAllEnquiry(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    


    /**
     * Delete Enquiry
     * @param req
     * @param res
     */
    deleteEnquiry(req, res) {
        let response = new Response(req, res);
        this.enquiry.deleteEnquiry(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = EnquiryController;
