'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const WishListModel = require('./../../../models/api/v1/wish_list');

class WishListController {
    
    constructor() {
        this.createWishList = this.createWishList.bind(this);
        this.getWishList = this.getWishList.bind(this);
        this.getAllWishList = this.getAllWishList.bind(this);
        this.deleteWishList = this.deleteWishList.bind(this);
        this.wishlist = new WishListModel();
    }

    /**
     * New WishList
     * @param req
     * @param res
     */
    createWishList(req, res) {
        let response = new Response(req, res);
        this.wishlist.createWishList(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Get WishList
     * @param req
     * @param res
     */
    getWishList(req, res) {
        let response = new Response(req, res);
        
            this.wishlist.getWishList(req.params.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    }

    getAllWishList(req, res) {
        let response = new Response(req, res);
        this.wishlist.getAllWishList(req.user.id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }    

     

    /**
     * Delete WishList
     * @param req
     * @param res
     */
    deleteWishList(req, res) {
        let response = new Response(req, res);
        this.wishlist.deleteWishList(req.params, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    
}

module.exports = WishListController;
