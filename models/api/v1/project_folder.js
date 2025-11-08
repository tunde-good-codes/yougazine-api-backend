'use strict';
const ProjectFolderCollection = require('../../../collections/project_folder');
const ProjectCollection = require('../../../collections/project');
const TemplateFolderCollection = require('../../../collections/template_folder');
const mongoose = require('mongoose');
const moment = require('moment');

class ProjectFolderModel {

    constructor() {

    }

    createProjectFolder(user_id, data, callback) {

        ProjectCollection.findOne({_id: data.project_id}, (err, projResult) => {
           
            if(err) {
                return callback(err);
            }

            if(projResult.status == 'submitted') {

                return callback({message: 'Project already submitted'});

            } else {

                  let newProjectFolderData = new ProjectFolderCollection({
                    'project_id': data.project_id,
                    'name': data.name,
                    'user_id': user_id,
                    'parent_folder': data.parent_folder ? data.parent_folder : null,
                    'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                });

                        newProjectFolderData.save((err, project) => {
                        if (err) {
                            callback(err);
                        }

            
                                callback(null, {
                                    message: "Project Folder added successfully",
                                    data: project});
                        
                    });
            }
        });

      
        
     }
  

    getAllProjectFolder(user_id, project_id, callback) {        
       
        ProjectFolderCollection.aggregate([

            {
                $match: {
                    $and: [
                        { project_id: mongoose.Types.ObjectId(project_id) },
                        { user_id: mongoose.Types.ObjectId(user_id) },
                        { parent_folder: null },
                    ]
                },
            },

          
           
                {
                    $project:
                        { _id: 1, name: 1, project_id: 1, user_id: 1, parent_folder: 1, status: 1, project: 1, sub_folders: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Project Folders fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getProjectFolder(user_id, id, callback) {

        ProjectFolderCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                        { user_id: mongoose.Types.ObjectId(user_id) },
                    ]
                },
            },           
           
           
            {
                $project:
                { _id: 1, name: 1, project_id: 1, user_id: 1, parent_folder: 1, status: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Project Folder fetched Successfully`,
                    'data': result
                });
            }
        });
    }

   
    

    deleteProjectFolder(data, callback) {
        ProjectFolderCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
               return callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Project Folder deleted successfully.'
                });
            }
        })
    }

    submitProjectFolder(data, callback) {
        let projectFolderSubmit = {
            'status': 'submitted',
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        ProjectFolderCollection.findByIdAndUpdate({ "_id": data.id },projectFolderSubmit, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {

            ProjectFolderCollection.updateMany({ "parent_folder": data.id },projectFolderSubmit, (err, subResult) => {
                if (err) {
                   return callback(err);
                }
            });

            ProjectFolderCollection.findOne({ _id: data.id }, (err, folderSubmitResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Project Folder submitted successfully.',
                    data: folderSubmitResult
                });
            });
           }
        });
    }

    
}

module.exports = ProjectFolderModel;
