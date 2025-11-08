'use strict';
const ProjectCollection = require('../../../collections/project');
const TemplateFolderCollection = require('../../../collections/template_folder');
const ProjectFolderCollection = require('../../../collections/project_folder');
const mongoose = require('mongoose');
const moment = require('moment');

class ProjectModel {

    constructor() {

    }

    createProject(user_id, data, callback) {

       
        let newProjectData = new ProjectCollection({
            'template_id': data.template_id,
            'name': data.name,
            'user_id': user_id,
            'event_date': data.event_date,
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newProjectData.save((err, result) => {
            if (err) {
               return callback(err);
            }

            TemplateFolderCollection.find({template_id: data.template_id}, (err, templateFolders) => {
                if(err) {
                  return callback(err);
                }
                let projectFolderData = [];
                      for (let i = 0; i < templateFolders.length; i++) {
                          projectFolderData.push({
                              'project_id': result.id,
                              'name': templateFolders[i].name,
                              'user_id': user_id,   
                              'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                          });
                  }
      
                  ProjectFolderCollection.insertMany(projectFolderData, (err, pfResult) => {
                      if (err) {
                          return callback(err);
                      }
                      console.log('Project folders added');
                  });
      
             });
             
               return callback(null, {
                    message: 'Project created successfully.',
                    data: result
                });
           
          
        });
     }
  

    getAllProject(user_id, callback) {
       
        ProjectCollection.aggregate([

            {
                $match: {
                    $and: [
                        { user_id: mongoose.Types.ObjectId(user_id) },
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
                $lookup: {
                    from: "project_files",
                    as: "project_files",
                    let: {project_id: "$_id"},
                    pipeline: [
                        // {$match: {$expr: {$eq: ["$project_id", "$$project_id"]}}},
                        {$match: {$expr:{ $and:[ {$eq: ["$project_id", "$$project_id"]},{ $or:[{$eq: ["$file_type", "image/jpeg"]},{$eq: ["$file_type", "image/png"]}]}]}}},
                        
                    ]
                   
                }
            },
            {
                $set: {
                    project_file: { $arrayElemAt: ["$project_files.image", 0] }
                }
              },
           
                {
                    $project:
                        { _id: 1, name: 1, template_id: 1, event_date: 1, template: 1, project_file: 1, status: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Projects fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getProject(id, callback) {

        ProjectCollection.aggregate([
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
                        {
                            $project:
                            { _id: 0, name: 1, slug: 1, featured: 1 }
                        }
                    ]
                   
                }
            },
            { "$unwind": "$template" },

            {
                $lookup: {
                    from: "project_files",
                    as: "project_files",
                    let: {project_id: "$_id"},
                    pipeline: [
                        {$match: {$expr:{ $and:[ {$eq: ["$project_id", "$$project_id"]},{ $or:[{$eq: ["$file_type", "image/jpeg"]},{$eq: ["$file_type", "image/png"]}]}]}}},
                        
                    ]
                   
                }
            },
            {
                $set: {
                    project_file: { $arrayElemAt: ["$project_files.image", 0] }
                }
              },
           
            {
                $project:
                { _id: 1, name: 1, template_id: 1, user_id: 1, event_date: 1, template: 1, project_file: 1, status: 1, created_at: 1, updated_at: 1 }
            }
        ], function (err, result) {
            if (err) {
               return callback(err);
            }

            if (result) {
                // result.__v = undefined;
               return callback(null, {
                    'message': `Project fetched Successfully`,
                    'data': result
                });
            }
        });
    }


    updateProject(user_id, data, callback) {
        let projectUpdate = {
            'name': data.name,
            'user_id': user_id,
            'event_date': data.event_date,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        ProjectCollection.findByIdAndUpdate({ "_id": data.id },projectUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {
            ProjectCollection.findOne({ _id: data.id }, (err, projectResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Project updated successfully.',
                    data: projectResult
                });
            });
           }
        });
    }

    

    deleteProject(data, callback) {
        ProjectCollection.findOne({_id: data.id}, (err, proj) => {
            if(err) {
                return callback(err);
            }
        if(proj) {
            if(proj.orderitem_id) {
                return callback({message: 'Project already purchased'});
            } else {
                 ProjectCollection.deleteOne({ _id: data.id }, (err, result) => {
                        if (err) {
                        return callback(err);
                        }

                        if (result) {
                            return callback(null, {
                                message: 'Project deleted successfully.'
                            });
                        }
                    });
            }
        } else {
            return callback({message: 'No data exists'})
        }
        });
       
    }

    submitProject(data, callback) {
        let projectSubmit = {
            'status': 'submitted',
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        ProjectCollection.findByIdAndUpdate({ "_id": data.id },projectSubmit, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {

           ProjectFolderCollection.updateMany({project_id: data.id}, projectSubmit, (err, prjectFolderRes) => {
                if(err) {
                    return callback(err);
                }
               
            });
            // ProjectCollection.findOne({ _id: data.id }, (err, projectResult) => {
            //     if (err) {
            //         callback(err);
            //     }
            //     callback(null, {
            //         message: 'Project updated successfully.',
            //         data: projectResult
            //     });
            // });
            callback(null, {
                message: 'Project updated successfully.',
                data: result
            });
           }
        });
    }

    getAllProjectsAdmin(callback) {
       
        ProjectCollection.aggregate([

                      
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
                $lookup: {
                    from: "project_files",
                    as: "project_files",
                    let: {project_id: "$_id"},
                    pipeline: [
                        // {$match: {$expr: {$eq: ["$project_id", "$$project_id"]}}},
                        {$match: {$expr:{ $and:[ {$eq: ["$project_id", "$$project_id"]},{ $or:[{$eq: ["$file_type", "image/jpeg"]},{$eq: ["$file_type", "image/png"]}]}]}}},
                        
                    ]
                   
                }
            },
            {
                $set: {
                    project_file: { $arrayElemAt: ["$project_files.image", 0] }
                }
              },
           
                {
                    $project:
                        { _id: 1, name: 1, template_id: 1, event_date: 1, template: 1, project_file: 1, status: 1, created_at: 1, updated_at: 1 }
                }], function (err, result) {
                    if (err) {
                       return callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                       return callback(null, {
                            'message': 'All Projects fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

    
}

module.exports = ProjectModel;
