'use strict';
const ClientCollection = require('../../../collections/client');
const UploadModel = require('./upload');
const mongoose = require('mongoose');
const moment = require('moment');

class ClientModel {

    constructor() {
        this.upload = new UploadModel();
    }

    createClient(data,file, callback) {
        
        this.upload.uploadImage('client', file, (err, res) => {
            if (err) {
                return callback(err);
            }
           
          let logo_url = res.Location;

            let newClientData = new ClientCollection({
                'name': data.name,
                // 'client_logo': logo_url,
                'client_logo': logo_url.split('.com/')[1],
                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
            });
            newClientData.save((err, result) => {
                if (err) {
                   return callback(err);
                }
                    callback(null, {
                        message: 'Client created successfully.',
                        data: result
                    });
               
              
            });
            
        });
        
       
    }

    getAllClient(user, callback) {
       
        ClientCollection.aggregate([
               
                {
                    $project:
                        { _id: 1, name: 1, client_logo: 1, created_at: 1, updated_at:1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Clients fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getClient(id, callback) {
        ClientCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $project:
                    { _id: 1, name: 1, client_logo: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Client fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateClient(data, file, callback) {
        let clientUpdate = {
            'name': data.name,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        ClientCollection.findByIdAndUpdate({ "_id": data.id },clientUpdate, (err, result) => {
            if (err) {
               return callback(err);
            }

           if(result) {

            if(file.length==0) {
                ClientCollection.findOne({ _id: data.id }, (err, clientResult) => {
                    if (err) {
                       return callback(err);
                    }
                    callback(null, {
                        message: 'Client updated successfully.',
                        data: clientResult
                    });
                });
            } else {

                this.upload.uploadImage('client', file, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    let logo_url = res.Location;
    
                    let clientLogoUpdate = {
                        // 'client_logo': logo_url,
                        'client_logo': logo_url.split('.com/')[1],
                        'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                    };
    
                    ClientCollection.findByIdAndUpdate({ "_id": data.id },clientLogoUpdate, (err, result) => {
                        if (err) {
                           return callback(err);
                        }
    
                        ClientCollection.findOne({ _id: data.id }, (err, clientResult) => {
                            if (err) {
                               return callback(err);
                            }
                            callback(null, {
                                message: 'Client updated successfully.',
                                data: clientResult
                            });
                        });
                    });
                });

            }
          
           

            
           }
        });
    }

  

    deleteClient(data, callback) {

       
              ClientCollection.deleteOne({ _id: data.id }, (err, result) => {
                    if (err) {
                       return callback(err);
                    }
        
                    if (result) {
                        return callback(null, {
                            message: 'Client deleted successfully.'
                        });
                    }
                
            
           
        });

        
    }

    
}

module.exports = ClientModel;
