'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const BlogCategoryModel = require('./../../../models/api/v1/blog_category');

class BlogCategoryController {
    /**
     * Faq API Middleares
     */
    constructor() {
        this.getBlogCategory = this.getBlogCategory.bind(this);
        this.getAllBlogCategory = this.getAllBlogCategory.bind(this);
        this.updateBlogCategory = this.updateBlogCategory.bind(this);
        this.deleteBlogCategory = this.deleteBlogCategory.bind(this);
        this.createBlogCategory = this.createBlogCategory.bind(this);
        this.blogcategory = new BlogCategoryModel();
    }

    /**
     * Get Faq
     * @param req
     * @param res
     */
    getBlogCategory(req, res) {
        let response = new Response(req, res);
        
            this.blogcategory.getBlogCategory(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllBlogCategory(req, res) {
        let response = new Response(req, res);
        this.blogcategory.getAllBlogCategory(req.user, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    

    /**
     * Update Faq
     * @param req
     * @param res
     */
    updateBlogCategory(req, res) {
        let response = new Response(req, res);
       
        this.blogcategory.updateBlogCategory(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

  

    /**
     * Delete Category
     * @param req
     * @param res
     */
    deleteBlogCategory(req, res) {
        let response = new Response(req, res);
        this.blogcategory.deleteBlogCategory(req.params, (error, result) => {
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
    createBlogCategory(req, res) {
        let response = new Response(req, res);
        this.blogcategory.createBlogCategory(req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = BlogCategoryController;
