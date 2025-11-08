'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const CreadFilesModel = require('./../../../models/api/v1/created_files');

class CreatedFilesController {
    
    constructor() {        
     
        this.uploadCreatedPdf = this.uploadCreatedPdf.bind(this);
        this.getCreatedFiles = this.getCreatedFiles.bind(this);
        this.approveDraft = this.approveDraft.bind(this);
        this.createdfiles = new CreadFilesModel();
    }

    /**
     * upload Created file
     * @param req
     * @param res
     */
  
    
    uploadCreatedPdf(req, res) {
        let response = new Response(req, res);
        
        this.createdfiles.uploadCreatedPdf(req.body, req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
       
    }
    
    getCreatedFiles(req, res) {
        let response = new Response(req, res);
        this.createdfiles.getCreatedFiles(req.params,(error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    approveDraft(req, res) {
        let response = new Response(req, res);
        this.createdfiles.approveDraft(req.body,(error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
   
   
    


}

module.exports = CreatedFilesController;
