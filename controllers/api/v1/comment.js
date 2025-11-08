'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const CommentModel = require('./../../../models/api/v1/comment');

class CommentController {
    
    constructor() {        
        this.createComment = this.createComment.bind(this);
        this.resolveComment = this.resolveComment.bind(this);
        this.deleteComment = this.deleteComment.bind(this);
        this.updateComment = this.updateComment.bind(this);
        this.comment = new CommentModel();
    }

    /**
     * New Comment
     * @param req
     * @param res
     */
    createComment(req, res) {
        let response = new Response(req, res);
        this.comment.createComment(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
       
    }    
    

    /**
     * Update Comment Status
     * @param req
     * @param res
     */
    resolveComment(req, res) {
        let response = new Response(req, res);
        this.comment.resolveComment(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }     

    /**
     * Delete Comment
     * @param req
     * @param res
     */
    deleteComment(req, res) {
        let response = new Response(req, res);
        this.comment.deleteComment(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Update Comment
     * @param req
     * @param res
     */
    updateComment(req, res) {
        let response = new Response(req, res);
        this.comment.updateComment(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }


}

module.exports = CommentController;
