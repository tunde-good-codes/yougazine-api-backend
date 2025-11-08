'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const BannerModel = require('./../../../models/api/v1/banner');

class BannerController {
    
    constructor() {        
       this.createBanner = this.createBanner.bind(this);
        this.getBanner = this.getBanner.bind(this);
        this.updateBanner = this.updateBanner.bind(this);
        this.banner = new BannerModel();
    }

    /**
     * New Banner
     * @param req
     * @param res
     */
    createBanner(req, res) {
        let response = new Response(req, res);
        this.banner.createBanner(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
       
    }

    
   
    /**
     * Get Banner
     * @param req
     * @param res
     */
    getBanner(req, res) {
        let response = new Response(req, res);
            this.banner.getBanner(req.body.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    } 

    /**
     * Update Banner
     * @param req
     * @param res
     */
    updateBanner(req, res) {
        let response = new Response(req, res);
       
        this.banner.updateBanner(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
     

    


}

module.exports = BannerController;
