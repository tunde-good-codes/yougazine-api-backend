'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const AboutUsModel = require('./../../../models/api/v1/about_us');

class AboutUsController {
    
    constructor() {        
       // this.createAboutUs = this.createAboutUs.bind(this);
        this.getAboutUs = this.getAboutUs.bind(this);
        this.updateAboutUs = this.updateAboutUs.bind(this);
        this.aboutus = new AboutUsModel();
    }

    /**
     * New AboutUs
     * @param req
     * @param res
     */
    // createAboutUs(req, res) {
    //     let response = new Response(req, res);
    //     this.aboutus.createAboutUs(req.body,req.files, (error, result) => {
    //         if (error) {
    //             response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
    //         } else {
    //             response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
    //         }
    //     });
       
    // }

    
   
    /**
     * Get AboutUs
     * @param req
     * @param res
     */
    getAboutUs(req, res) {
        let response = new Response(req, res);
            this.aboutus.getAboutUs(req.body.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    } 

    /**
     * Update AboutUs
     * @param req
     * @param res
     */
    updateAboutUs(req, res) {
        let response = new Response(req, res);
       
        this.aboutus.updateAboutUs(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
     

    


}

module.exports = AboutUsController;
