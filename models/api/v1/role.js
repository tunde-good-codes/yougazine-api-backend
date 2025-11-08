'use strict';
const RoleCollection = require('../../../collections/role');
const mongoose = require('mongoose');
const moment = require('moment');

class RoleModel {

    constructor() {

    }

    getAllRole(user, callback) {
       
            RoleCollection.aggregate([
               
                {
                    $project:
                        { _id: 1, name: 1, created_at: 1, }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All Roles fetched successfully',
                            'data': result
                        });
                    }
                });
       
    }

   
    getRole(id, callback) {
        RoleCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
           
            {
                $project:
                    { _id: 1, name: 1, created_at: 1 }
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                callback(null, {
                    'message': `Role fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    updateRole(data, callback) {
        let roleUpdate = {
            'name': data.name ? data.name : undefined,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        RoleCollection.findByIdAndUpdate({ "_id": data.id },roleUpdate, (err, result) => {
            if (err) {
                callback(err);
            }

           if(result) {
            RoleCollection.findOne({ _id: data.id }, (err, roleResult) => {
                if (err) {
                    callback(err);
                }
                callback(null, {
                    message: 'Role updated successfully.',
                    data: roleResult
                });
            });
           }
        });
    }

  

    deleteRole(data, callback) {
        RoleCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'Role deleted successfully.'
                });
            }
        })
    }

    createRole(data, callback) {
        let newRoleData = new RoleCollection({
            'name': data.name ? data.name : undefined,
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        });
        newRoleData.save((err, result) => {
            if (err) {
                callback(err);
            }
                callback(null, {
                    message: 'Role created successfully.',
                    data: result
                });
           
          
        });
    }
}

module.exports = RoleModel;
