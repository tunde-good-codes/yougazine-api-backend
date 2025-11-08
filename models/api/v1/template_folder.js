'use strict';
const TemplateFolderCollection = require('../../../collections/template_folder');
const mongoose = require('mongoose');
const moment = require('moment');

class TemplateFolderModel {

    constructor() {

    }

    createTemplateFolder(data, callback) {

       
        let newTemplateFolderData = new TemplateFolderCollection({
            'template_id': data.template_id,
            'name': data.name,
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newTemplateFolderData.save((err, result) => {
            if (err) {
               return callback(err);
            }
               return callback(null, {
                    message: 'Template Folder created successfully.',
                    data: result
                });
           
          
        });
     }
  

    getAllTemplateFolder(template_id, callback) {
       
        TemplateFolderCollection.aggregate([

            {
                $match: {
                    $and: [
                        { template_id: mongoose.Types.ObjectId(template_id) },
                    ]
                },
            },
           
            {
                $lookup: {
                    from: "templates",
                    as: "template",
                    let: {template_id: "$template_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$template_id"]}}},
                        
                    ]
                   
                }
            },           
            { "$unwind": "$template" },
                {
                    $project:
                        { _id: 1, name: 1, template_id: 1, template: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Template Folders fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getTemplateFolder(id, callback) {

        TemplateFolderCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $lookup: {
                    from: "templates",
                    as: "template",
                    let: {template_id: "$template_id"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$template_id"]}}},
                        
                    ]
                   
                }
            },
           
            {
                $project:
                { _id: 1, name: 1, template_id: 1, template: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Template Folder fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateTemplateFolder(data, callback) {
        let templateFolderUpdate = {
            'template_id': data.template_id,
            'name': data.name,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        TemplateFolderCollection.findByIdAndUpdate({ "_id": data.id },templateFolderUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {
            TemplateFolderCollection.findOne({ _id: data.id }, (err, templateFolderResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Template Folder updated successfully.',
                    data: templateFolderResult
                });
            });
           }
        });
    }

    

    deleteTemplateFolder(data, callback) {
        TemplateFolderCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Template Folder deleted successfully.'
                });
            }
        })
    }

    
}

module.exports = TemplateFolderModel;
