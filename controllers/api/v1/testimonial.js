'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const TestimonialModel = require('./../../../models/api/v1/testimonial');

class TestimonialController {
    
    constructor() {        
        this.createTestimonial = this.createTestimonial.bind(this);
        this.getTestimonial = this.getTestimonial.bind(this);
        this.getAllTestimonial = this.getAllTestimonial.bind(this);
        this.updateTestimonial = this.updateTestimonial.bind(this);
        this.deleteTestimonial = this.deleteTestimonial.bind(this);
        this.testimonial = new TestimonialModel();
    }

    /**
     * New Testimonial
     * @param req
     * @param res
     */
    createTestimonial(req, res) {
        let response = new Response(req, res);
        this.testimonial.createTestimonial(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
       
    }

    
    getAllTestimonial(req, res) {
        let response = new Response(req, res);
        this.testimonial.getAllTestimonial((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Testimonial
     * @param req
     * @param res
     */
    getTestimonial(req, res) {
        let response = new Response(req, res);
            this.testimonial.getTestimonial(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    } 

    /**
     * Update Testimonial
     * @param req
     * @param res
     */
    updateTestimonial(req, res) {
        let response = new Response(req, res);
       
        this.testimonial.updateTestimonial(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
     

    /**
     * Delete Testimonial
     * @param req
     * @param res
     */
    deleteTestimonial(req, res) {
        let response = new Response(req, res);
        this.testimonial.deleteTestimonial(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
    


}

module.exports = TestimonialController;
