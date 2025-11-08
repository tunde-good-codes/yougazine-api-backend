'use strict';
const UserCollection = require('../../../collections/user');
const mongoose = require('mongoose');
const moment = require('moment');
const UploadModel = require('./upload');

class UserModel {

    constructor() {
        this.upload = new UploadModel();
    }

    getAllUser(user, callback) {
       
            UserCollection.aggregate([
                {$set: {role: {$toObjectId: "$role"} }}, 
                {
                    $lookup: {
                        from: "roles",
                        as: "role_name",
                        let: {role_id: "$role"},
                        pipeline: [
                            {$match: {$expr: {$eq: ["$_id", "$$role_id"]}}},
                            { $project : { name:1 } }
                        ]
                        // from: "roles",
                        // localField: "role",
                        // foreignField: "_id",
                        // as: "role_name"
                    }
                },
                {
                    $unwind: {
                      path: "$role_name"
                    }
                  },
                  {
                    $set: {
                      role_name: {"$toLower":"$role_name.name"},
                    }
                  },
               
                {
                    $project:
                        { _id: 1, first_name: 1, last_name: 1, email: 1, created_at: 1, role: 1, role_name:1 }
                }], function (err, result) {
                    if (err) {
                        callback(err);
                    }

                    if (result) {
                        // result.__v = undefined;
                        callback(null, {
                            'message': 'All users fetched successfully',
                            'data': result
                        });
                    }
                });
      
    }
  

    getUser(id, callback) {
        UserCollection.aggregate([
            {
                $match: {
                    $and: [
                        { _id: mongoose.Types.ObjectId(id) },
                    ]
                },
            },
            {$set: {role: {$toObjectId: "$role"} }}, 
            {
                $lookup: {
                    from: "roles",
                    as: "role_name",
                    let: {role_id: "$role"},
                    pipeline: [
                        {$match: {$expr: {$eq: ["$_id", "$$role_id"]}}},
                        { $project : { name:1 } }
                    ]
                   
                }
            },
            {
                $unwind: {
                  path: "$role_name"
                }
              },
              {
                $set: {
                  role_name: {"$toLower":"$role_name.name"},
                }
              },
           
            {
                $project:
                    { _id: 1, first_name: 1, last_name: 1, email: 1, mobile: 1, created_at: 1, role: 1, role_name: 1}
            }
        ], function (err, result) {
            if (err) {
                callback(err);
            }

            if (result) {
                // result.__v = undefined;
                result.password = undefined;
                callback(null, {
                    'message': `User details fetched Successfully`,
                    'data': result
                });
            }
        });
    }

    
    updateUser(data, callback) {
        let userUpdate = {
            'first_name': data.first_name ? data.first_name : undefined,
            'last_name': data.last_name ? data.last_name : undefined,
            'email': data.email ? data.email : undefined,
            'mobile': data.mobile ? data.mobile : undefined,
            'role': data.role ? data.role : undefined,
            'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
        };
        UserCollection.findOne({ "_id": data.id }, (err, r) => {
            if (err) {
                callback(err);
            }

            UserCollection.updateOne({ _id: mongoose.Types.ObjectId(data.id) }, userUpdate, (err, res) => {
                if (err) {
                    callback(err);
                }

                if (res) {
                    UserCollection.findOne({ _id: data.id }, (err, userResult) => {
                        if (err) {
                            callback(err);
                        }

                        userResult.__v = undefined;
                        userResult.password = undefined;
                        callback(null, {
                            message: 'User updated successfully.',
                            data: userResult
                        });
                    });
                }
            });
        });
    }

   

    deleteUser(data, callback) {
        UserCollection.deleteOne({ _id: data.id }, (err, result) => {
            if (err) {
                callback(err);
            }

            if (result) {
                return callback(null, {
                    message: 'User deleted successfully.'
                });
            }
        })
    }

    profileImgUpdate(id, file, callback) {
        this.upload.uploadImage('profile', file, (err, res) => {
            if (err) {
                return callback(err);
            }
            let profile_img = res.Location;

            let profileImgUpdate = {
                'profile_image': profile_img.split('.com/')[1],
                'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
            };

            UserCollection.findByIdAndUpdate({ "_id": id }, profileImgUpdate, (err, result) => {
                if (err) {
                    callback(err);
                }

                UserCollection.findOne({ _id: id }, (err, userResult) => {
                    if (err) {
                        callback(err);
                    }
                    userResult.__v = undefined;  
                    userResult.password = undefined;
                    callback(null, {
                        message: 'Profile Image updated successfully.',
                        data: userResult
                    });
                });
            });
        });
    }
}

module.exports = UserModel;
