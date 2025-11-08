'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const ReviewModel = require('./../../../models/api/v1/review');

class ReviewController {
    
    constructor() {        
        this.createReview = this.createReview.bind(this);
        this.getReview = this.getReview.bind(this);
        this.getAllReview = this.getAllReview.bind(this);
        this.deleteReview = this.deleteReview.bind(this);
        this.deleteReviewImage = this.deleteReviewImage.bind(this);
        this.updateReviewStatus = this.updateReviewStatus.bind(this);
        this.review = new ReviewModel();
    }

    /**
     * New Review
     * @param req
     * @param res
     */
    createReview(req, res) {
        let response = new Response(req, res);
        this.review.createReview(req.user, req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
       
    }

    
    getAllReview(req, res) {
        let response = new Response(req, res);
        this.review.getAllReview(req.params.template_id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get Review
     * @param req
     * @param res
     */
    getReview(req, res) {
        let response = new Response(req, res);
        
            this.review.getReview(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    } 
     

    /**
     * Delete Review
     * @param req
     * @param res
     */
    deleteReview(req, res) {
        let response = new Response(req, res);
        this.review.deleteReview(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

   
     /**
     * Delete Review Image
     * @param req
     * @param res
     */
     deleteReviewImage(req, res) {
        let response = new Response(req, res);
        this.review.deleteReviewImage(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }     

    /**
     * Update Review Status
     * @param req
     * @param res
     */
    updateReviewStatus(req, res) {
        let response = new Response(req, res);
        this.review.updateReviewStatus(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }     


}

module.exports = ReviewController;
