'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const WhyYouNeedModel = require('./../../../models/api/v1/whyyou_need');

class WhyYouNeedController {
    
    constructor() {        
        //this.createWhyYouNeed = this.createWhyYouNeed.bind(this);
        this.getWhyYouNeed = this.getWhyYouNeed.bind(this);
        this.updateWhyYouNeed = this.updateWhyYouNeed.bind(this);
        this.whyyouneed = new WhyYouNeedModel();
    }

    /**
     * New WhyYouNeed
     * @param req
     * @param res
     */
    // createWhyYouNeed(req, res) {
    //     let response = new Response(req, res);
    //     this.whyyouneed.createWhyYouNeed(req.body,req.files, (error, result) => {
    //         if (error) {
    //             response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
    //         } else {
    //             response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
    //         }
    //     });
       
    // }

    
   
    /**
     * Get WhyYouNeed
     * @param req
     * @param res
     */
    getWhyYouNeed(req, res) {
        let response = new Response(req, res);
            this.whyyouneed.getWhyYouNeed(req.body.id, (error, result) => {
                if (error) {
                    response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
                } else {
                    response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
                }
            });
        
    } 

    /**
     * Update WhyYouNeed
     * @param req
     * @param res
     */
    updateWhyYouNeed(req, res) {
        let response = new Response(req, res);
       
        this.whyyouneed.updateWhyYouNeed(req.body,req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
     

    


}

module.exports = WhyYouNeedController;
