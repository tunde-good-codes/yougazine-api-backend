'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const PageModel = require('./../../../models/api/v1/page');

class PageController {
    /**
     * Faq API Middleares
     */
    constructor() {
        this.getPage= this.getPage.bind(this);
        this.getAllPage = this.getAllPage.bind(this);
        this.updatePage = this.updatePage.bind(this);
        this.deletePage = this.deletePage.bind(this);
        this.createPage = this.createPage.bind(this);
        this.page = new PageModel();
    }

    /**
     * Get Page
     * @param req
     * @param res
     */
    getPage(req, res) {
        let response = new Response(req, res);
        
            this.page.getPage(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllPage(req, res) {
        let response = new Response(req, res);
        this.page.getAllPage((error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Page
     * @param req
     * @param res
     */
    updatePage(req, res) {
        let response = new Response(req, res);
        this.page.updatePage(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Page
     * @param req
     * @param res
     */
    deletePage(req, res) {
        let response = new Response(req, res);
        this.page.deletePage(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * New Page
     * @param req
     * @param res
     */
    createPage(req, res) {
        let response = new Response(req, res);
        this.page.createPage(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = PageController;
