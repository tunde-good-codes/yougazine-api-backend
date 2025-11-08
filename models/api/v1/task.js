'use strict';

const async = require('async');
const moment = require('moment');
const mongoose = require('mongoose');
const UploadModel = require('./upload');
const TaskCollection = require('../../../collections/task');
const TaskFileCollection = require('../../../collections/task_file');
const TagCollection = require('../../../collections/tag');
const common = require('../../../helpers/common');
const config = require('./../../../config');
const TaskScheduledCollection = require('../../../collections/task_scheduled');

class TaskModel {

    constructor() {
        this.upload = new UploadModel();
    }

    listTask(user_id, data, callback) {
        const tasks = [
            function get(cb) {
                let condition = ''
                if (data.is_month.toString() === 'true' && data.month) {
                    condition = {month: data.month, is_month: true}
                } else {
                    condition = {date: new Date(data.date), is_month: false}
                }
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user_id)},
                                condition
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "tags",
                            as: "tags",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}}
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "taskfiles",
                            as: "files",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}},
                                {
                                    $project: {
                                        _id: 1,
                                        task_id: 1,
                                        file: 1,
                                        file_url: {$concat: [config.aws.task, "$file"]},
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $sort: {order: 1}
                    },
                    {
                        $project: {
                            _id: 1,
                            user_id: 1,
                            description: 1,
                            order: 1,
                            is_old: 1,
                            is_completed: 1,
                            date: 1,
                            month: 1,
                            is_month: 1,
                            tags: 1,
                            created_at: 1,
                            updated_at: 1,
                            files: 1
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, result);
                });
            }
        ]

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task fetched successfully.',
                'data': results,
            });
        });
    }

    editTask(user_id, id, data, files, callback) {
        let self = this;
        const tasks = [
            function edit(cb) {
                let task = {
                    'description': data.description,
                    'updated_at': moment().format('YYYY-MM-DD HH:mm:ss')
                };
                TaskCollection.updateOne({'_id': mongoose.Types.ObjectId(id)}, task, (err, result) => {
                    if (err) {
                        return callback(err);
                    }

                    if(data.scheduled){
                        let taskScheduledCollection={
                            'scheduled':data.scheduled,
                        };
                        TaskScheduledCollection.updateOne({'baseTask_id': mongoose.Types.ObjectId(id)}, taskScheduledCollection, (err, result) => {
                            if (err) {
                                return callback(err);
                            }
                        }
                        ) 
                    }

                    cb(null, {task: result})
                })
            },

            function tagEdit(payload, cb) {
                TagCollection.remove({'task_id': mongoose.Types.ObjectId(id)}, (err, tagResult) => {
                    if (err) {
                        return callback(err);
                    }

                    if (tagResult) {
                        if (data.tags) {
                            let tagArray = data.tags.split(',')
                            if (tagArray && tagArray.length > 0) {
                                tagArray.forEach(val => {
                                    let tag = new TagCollection({
                                        'task_id': mongoose.Types.ObjectId(id),
                                        'tag': val.trim(),
                                        'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                                    });
                                    tag.save((err, tagResult) => {
                                        if (err) {
                                            return callback(err);
                                        }
                                        // console.log(tagResult)
                                    })
                                })
                            }
                        }
                        cb(null, {task: payload.task})
                    }
                })
            },
            function imageDelete(payload, cb) {
                if (data.deleted_images && data.deleted_images.length > 0) {
                    const deleteImage = async () => {
                        for (let i = 0; i < data.deleted_images.length; i++) {
                            let obj = data.deleted_images[i];
                            await TaskFileCollection.findOne({'_id': mongoose.Types.ObjectId(obj)}, (err, taskFile) => {
                                if (err) {
                                    return callback(err);
                                }
                                if (taskFile) {
                                    self.upload.deleteImage('task', taskFile.file, (err, res) => {
                                        if (err) {
                                            return callback(err);
                                        }

                                        TaskFileCollection.deleteOne({'_id': mongoose.Types.ObjectId(obj)}, (err, remove) => {
                                            if (err) {
                                                return callback(err);
                                            }

                                            console.log(remove);
                                        });
                                    });
                                }
                            })
                        }
                    }
                    deleteImage().then(() => {
                        cb(null, {task: payload.task})
                    })
                } else {
                    cb(null, {task: payload.task})
                }
            },
            function imageUpload(payload, cb) {
                if (files && files.length > 0) {
                    self.upload.uploadMultipleImage('task', files, (err, res) => {
                        if (err) {
                            return callback(err);
                        }

                        let files = [];
                        for (let i = 0; i < res.length; i++) {
                            let fileNameIndex = res[i].key.lastIndexOf("/") + 1;
                            let filename = res[i].key.substr(fileNameIndex);
                            files.push({
                                'task_id': mongoose.Types.ObjectId(id),
                                'file': filename,
                                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                            });
                        }

                        TaskFileCollection.insertMany(files, (err, fileResult) => {
                            if (err) {
                                return cb(err);
                            }
                            cb(null, {task: payload.task})
                        });
                    });
                } else {
                    cb(null, {task: payload.task})
                }
            },
            function get(payload, cb) {
                const sleep = async () => {
                    await new Promise(r => setTimeout(r, 2000));
                }
                sleep().then(() => {
                    TaskCollection.aggregate([
                        {
                            $match: {
                                $and: [
                                    {_id: mongoose.Types.ObjectId(id)},
                                ]
                            }
                        },
                        {
                            $lookup: {
                                from: "tags",
                                as: "tags",
                                let: {task_id: "$_id"},
                                pipeline: [
                                    {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}}
                                ]
                            }
                        },
                        {
                            $lookup: {
                                from: "taskfiles",
                                as: "files",
                                let: {task_id: "$_id"},
                                pipeline: [
                                    {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}},
                                    {
                                        $project: {
                                            _id: 1,
                                            task_id: 1,
                                            file: 1,
                                            file_url: {$concat: [config.aws.task, "$file"]},
                                        }
                                    }
                                ]
                            }
                        },
                        {
                            $project: {
                                _id: 1,
                                user_id: 1,
                                description: 1,
                                order: 1,
                                is_old: 1,
                                is_completed: 1,
                                date: 1,
                                month: 1,
                                is_month: 1,
                                tags: 1,
                                files: 1
                            }
                        }
                    ]).exec((err, result) => {
                        if (err) {
                            callback(err);
                        }

                        cb(null, result[0]);
                    });
                })
            }
        ];

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task updated successfully.',
                'data': results
            });
        });
    }

    finishedTask(user_id, callback) {
        const tasks = [
            function get(cb) {
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user_id)},
                                {is_completed: true}
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "tags",
                            as: "tags",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}}
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "taskfiles",
                            as: "files",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}},
                                {
                                    $project: {
                                        _id: 1,
                                        task_id: 1,
                                        file: 1,
                                        file_url: {$concat: [config.aws.task, "$file"]},
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $sort: {
                            updated_at: -1
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, result);
                });
            }
        ]
        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task fetched successfully.',
                'data': results
            });
        });
    }

    allUserTasks(user_id, callback) {
        const tasks = [
            function get(cb) {
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user_id)}
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "tags",
                            as: "tags",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}}
                            ]
                        }
                    },
                    {
                        $lookup: {
                            from: "taskfiles",
                            as: "files",
                            let: {task_id: "$_id"},
                            pipeline: [
                                {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}},
                                {
                                    $project: {
                                        _id: 1,
                                        task_id: 1,
                                        file: 1,
                                        file_url: {$concat: [config.aws.task, "$file"]},
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $sort: {
                            updated_at: -1
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, result);
                });
            }
        ]
        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task fetched successfully.',
                'data': results
            });
        });
    }

    addTask(user_id, data, files, callback) {
        let self = this;
        const tasks = [
            function validate(cb) {
                if (data.is_month) {
                    if (data.is_month === 'true') {
                        data.date = undefined;
                        if (!data.month) {
                            return callback({'message': 'Field is required.', 'field': 'month'});
                        } else {
                            cb(null, data)
                        }
                    }
                    if (data.is_month === 'false') {
                        data.month = undefined;
                        if (!data.date) {
                            return callback({'message': 'Field is required.', 'field': 'date'});
                        } else {
                            cb(null, data)
                        }
                    }
                } else {
                    return callback({'message': 'Field is required.', 'field': 'is_month'});
                }
            },
            function count(payload, cb) {
                TaskCollection.find({user_id: mongoose.Types.ObjectId(user_id), date: data.date, is_month: false}, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    cb(null, {count: result.length});
                })
            },

            function overWriteCountForMonth(payload, cb) {
                if (data.is_month && data.is_month.toString() === 'true') {
                    TaskCollection.find({
                        user_id: mongoose.Types.ObjectId(user_id),
                        month: data.month,
                        is_month: true
                    }, (err, result) => {
                        if (err) {
                            return callback(err);
                        }
                        cb(null, {count: result.length});
                    })
                } else {
                    cb(null, {count: payload.count});
                }
            },

            function add(payload, cb) {
                let task = new TaskCollection({
                    'user_id': mongoose.Types.ObjectId(user_id),
                    'description': data.description,
                    'order': parseInt(payload.count) + 1,
                    'is_month': data.is_month,
                    'date': data.date,
                    'month': data.month,
                    'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                });
                //var taskData = task;
                task.save((err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    else{
                        if(data.scheduled){

                            /*for (let i = 1; i <= 10; i++) {
                                let momentDate = moment();
                                if (data.scheduled == "daily") {
                                    momentDate = momentDate.add(i,"days")
                                }
                                else if(data.scheduled == "weekly"){
                                    momentDate = momentDate.add(i,"weeks")
                                }
                                else if(data.scheduled == "biweekly"){
                                    momentDate = momentDate.add(i+2,"days")
                                }
                                else if(data.scheduled == "monthly"){
                                    momentDate = momentDate.add(i,"months")
                                }

                                taskData.date = momentDate.format("YYYY-MM-DD")
                                taskData.created_at = momentDate.format("YYYY-MM-DD HH:mm:ss")
                                taskData.order = taskData.order + i;
                                task.save((err) => {  if (err) {return callback(err);}})
                            }*/

                            let taskScheduledCollection=new TaskScheduledCollection({
                                'user_id': mongoose.Types.ObjectId(user_id),
                                'task_id': mongoose.Types.ObjectId(task._id),
                                'baseTask_id': mongoose.Types.ObjectId(task._id),
                                'scheduled':data.scheduled,
                                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                            });
                            taskScheduledCollection.save((err, result) => {
                                if (err) {
                                    return callback(err);
                                }
                            }
                            ) 
                        }
                    }

                    result.__v = undefined;
                    cb(null, {task: result});
                });
            },
                        

            function addTag(payload, cb) {
                if (data.tags) {
                    const insertManyTag = async () => {
                        let tagArray = await data.tags.split(',')
                        if (tagArray && tagArray.length > 0) {
                            for (let i = 0; i < tagArray.length; i++) {
                                await TagCollection.create({
                                    'task_id': mongoose.Types.ObjectId(payload.task._id),
                                    'tag': tagArray[i],
                                    'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                                }, (err, result) => {
                                    if (err) {
                                        console.log(err);
                                    }
                                });
                            }
                        }
                    }
                    insertManyTag().then(() => {
                        cb(null, {
                            task: payload.task
                        });
                    })
                } else {
                    cb(null, {
                        task: payload.task
                    });
                }
            },
            function uploadFile(payload, cb) {
                if (files && files.length > 0) {
                    self.upload.uploadMultipleImage('task', files, (err, res) => {
                        if (err) {
                            return callback(err);
                        }

                        let files = [];
                        for (let i = 0; i < res.length; i++) {
                            let fileNameIndex = res[i].key.lastIndexOf("/") + 1;
                            let filename = res[i].key.substr(fileNameIndex);
                            files.push({
                                'task_id': mongoose.Types.ObjectId(payload.task._id),
                                'file': filename,
                                'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
                            });
                        }

                        TaskFileCollection.insertMany(files, (err, fileResult) => {
                            if (err) {
                                return cb(err);
                            }
                            cb(null, {
                                task: payload.task,
                                files: fileResult
                            });
                        });
                    });
                } else {
                    cb(null, {task: payload.task});
                }
            },
            function get(payload, cb) {
                const sleep = async () => {
                    await new Promise(r => setTimeout(r, 2000));
                }
                sleep().then(() => {
                    TaskCollection.aggregate([
                        {
                            $match: {
                                $and: [
                                    {_id: mongoose.Types.ObjectId(payload.task._id)},
                                ]
                            }
                        },
                        {
                            $lookup: {
                                from: "tags",
                                as: "tags",
                                let: {task_id: "$_id"},
                                pipeline: [
                                    {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}}
                                ]
                            }
                        },
                        {
                            $lookup: {
                                from: "taskfiles",
                                as: "files",
                                let: {task_id: "$_id"},
                                pipeline: [
                                    {$match: {$expr: {$eq: ["$task_id", "$$task_id"]}}},
                                    {
                                        $project: {
                                            _id: 1,
                                            task_id: 1,
                                            file: 1,
                                            file_url: {$concat: [config.aws.task, "$file"]},
                                        }
                                    }
                                ]
                            }
                        },
                        {
                            $project: {
                                _id: 1,
                                user_id: 1,
                                description: 1,
                                order: 1,
                                is_old: 1,
                                is_completed: 1,
                                date: 1,
                                month: 1,
                                is_month: 1,
                                tags: 1,
                                files: 1
                            }
                        }
                    ]).exec((err, result) => {
                        if (err) {
                            callback(err);
                        }

                        cb(null, {task: result[0]});
                    });
                })
            },
            function getNewCount(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: false
                }
                let toDay = false
                let dateModify = new Date(payload.task.date);
                let newDate = dateModify.getUTCFullYear() + '-' + ("0" + (dateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + dateModify.getUTCDate()).slice(-2);
                if (payload.task.date && newDate === moment().format('YYYY-MM-DD')) {
                    toDay = true
                }
                if (payload.task.is_month === true && payload.task.month) {
                    condition.month = payload.task.month
                    condition.is_month = true
                } else {
                    let taskDate = new Date(payload.task.date);
                    condition.date = taskDate.getUTCFullYear() + '-' + ("0" + (taskDate.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2)
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, results) => {
                    if (err) {
                        return callback(err);
                    }

                    let id = '';
                    if (payload.task.is_month === true && payload.task.month) {
                        id = moment(payload.task.month).format('YYYY-MM')
                    } else {
                        let taskDate = new Date(payload.task.date);
                        id = taskDate.getUTCFullYear() + '-' + ("0" + (taskDate.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2)
                    }
                    cb(null, {
                        task: payload.task,
                        updated_details: {
                            id: id,
                            is_month: payload.task.is_month,
                            count: results.length,
                            countColorBG: (toDay && payload.task.is_month === false && results.length > 0) ? 'danger' : 'warning'
                        }
                    })
                })
            },
            function getCountColorBG(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: true
                }
                if (payload.task.is_month === true && payload.task.month) {
                    condition.month = moment().format('DD-MM')
                    condition.is_month = true
                } else {
                    condition.date = {$gt: moment().add(-1, 'days'), $lt: moment()}
                    condition.is_month = false
                }

                TaskCollection.find(condition, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    payload.task.updated_details = payload.updated_details
                    if (result && payload.updated_details.count === 0 && result.length > 0) {
                        if (payload.task.is_month === false) {
                            // payload.task.updated_details.countColorBG = 'success'
                        }
                        cb(null, payload.task)
                    } else {
                        cb(null, payload.task)
                    }
                })
            }
        ];

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task added successfully.',
                'data': results,
            });
        });
    }


    deleteTask(user_id, id, data, callback) {
        const tasks = [
            function getTask(cb) {
                TaskCollection.findOne({'_id': mongoose.Types.ObjectId(id)}, (err, task) => {
                    if (err) {
                        callback(err);
                    }
                    if (task) {
                        cb(null, {task: task});
                    } else {
                        return callback({'message': 'Task not found.', 'field': 'task'});
                    }
                })
            },
            function getAllTaskOnDate(payload, cb) {
                let condition = ''
                if (payload.task.is_month && payload.task.is_month === true) {
                    condition = {month: payload.task.month, order: {$ne: 0}}
                } else {
                    condition = {date: new Date(payload.task.date), order: {$ne: 0}}
                }
                TaskCollection.find(condition, (err, task) => {
                    if (err) {
                        return callback(err);
                    }
                    if (task) {
                        cb(null, {
                            task: payload.task,
                            allTask: task
                        });
                    }
                })
            },
            function deleteTask(payload, cb) {
                TaskCollection.remove({'_id': mongoose.Types.ObjectId(id)}, (err, res) => {
                    if (err) {
                        callback(err);
                    }
                    cb(null, {
                        task: payload.task,
                        allTask: payload.allTask
                    });
                });
            },
            function rearrangeOrderOldTask(payload, cb) {
                const rearrangeOrder = async () => {
                    let dateOrMonth = ''
                    if (payload.task.is_month === true && payload.task.month) {
                        dateOrMonth = payload.task.month;
                    } else {
                        dateOrMonth = payload.task.date
                    }
                    await common.rearrangeOrder(user_id, dateOrMonth, payload.task.is_month)
                }
                rearrangeOrder().then(() => {
                    cb(null, {
                        task: payload.task,
                        allTask: payload.allTask
                    })
                })
            },
            function getNewCount(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: false
                }
                if (payload.task.is_month === true && payload.task.month) {
                    condition.month = payload.task.month
                    condition.is_month = true
                } else {
                    condition.date = new Date(payload.task.date)
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, results) => {
                    if (err) {
                        return callback(err);
                    }

                    let id = ''
                    if (payload.task.is_month === true && payload.task.month) {
                        id = moment(payload.task.month).format('YYYY-MM')
                    } else {
                        let taskDate = new Date(payload.task.date);
                        id = taskDate.getUTCFullYear() + '-' + ("0" + (taskDate.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2)
                    }
                    cb(null, {
                        task: payload.task,
                        updated_details: {
                            id: id,
                            is_month: payload.task.is_month,
                            count: results.length,
                            countColorBG: (payload.task.is_month === false && results.length > 0) ? 'danger' : 'warning'
                        }
                    })
                })
            },
            function getCountColorBG(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: true
                }
                if (payload.task.is_month === true && payload.task.month) {
                    condition.month = moment().format('DD-MM')
                    condition.is_month = true
                } else {
                    condition.date = {$gt: moment().add(-1, 'days'), $lt: moment()}
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    if (result && payload.updated_details.count === 0 && result.length >= 0) {
                        let updated_details = payload.updated_details
                        let dateModify = new Date(payload.task.date);
                        let oldDate = dateModify.getUTCFullYear() + '-' + ("0" + (dateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + dateModify.getUTCDate()).slice(-2);
                        if (oldDate === moment().format('YYYY-MM-DD').toString() && payload.task.is_month === false) {
                            updated_details.countColorBG = 'success'
                        }
                        cb(null, updated_details)
                    } else {
                        cb(null, payload.updated_details)
                    }
                })
            }
        ]

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task deleted successfully.',
                'data': results,
            });
        });
    }

    doneTask(user_id, id, data, callback) {
        const tasks = [
            function getTask(cb) {
                TaskCollection.findOne({'_id': mongoose.Types.ObjectId(id)}, (err, task) => {
                    if (err) {
                        callback(err);
                    }
                    if (task) {
                        cb(null, {task: task});
                    }
                })
            },
            function validate(payload, cb) {
                if (payload.task.is_completed.toString() === data.is_completed.toString()) {
                    return callback({
                        'message': 'Task already set as ' + ((payload.task.is_completed) ? 'done' : 'undone'),
                        'field': 'is_completed'
                    });
                } else {
                    cb(null, {task: payload.task});
                }
            },
            function getAllTaskOnDate(payload, cb) {
                let condition = ''
                if (payload.task.is_month && payload.task.is_month === true) {
                    condition = {user_id: mongoose.Types.ObjectId(user_id), month: payload.task.month, order: {$ne: 0}}
                } else {
                    condition = {
                        user_id: mongoose.Types.ObjectId(user_id),
                        date: new Date(payload.task.date),
                        order: {$ne: 0}
                    }
                }
                TaskCollection.find(condition, (err, task) => {
                    if (err) {
                        callback(err);
                    }
                    if (task) {
                        cb(null, {
                            task: payload.task,
                            allTask: task
                        });
                    }
                })
            },
            function updateTask(payload, cb) {
                let task = {
                    is_completed: data.is_completed,
                    updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
                };
                if (data.is_completed === 'true') {
                    task.order = 0
                } else {
                    task.order = payload.allTask.length + 1
                }

                TaskCollection.updateOne({'_id': mongoose.Types.ObjectId(id)}, task, (err, res) => {
                    if (err) {
                        callback(err);
                    }
                    cb(null, {
                        task: payload.task,
                        allTask: payload.allTask
                    });
                });
            },
            function rearrangeOrderOldTask(payload, cb) {
                const rearrangeOrder = async () => {
                    let dateOrMonth = ''
                    if (payload.task.is_month === true && payload.task.month) {
                        dateOrMonth = payload.task.month;
                    } else {
                        dateOrMonth = payload.task.date
                    }
                    if (data.is_completed === 'true') {
                        await common.rearrangeOrder(user_id, dateOrMonth, payload.task.is_month)
                    }
                }
                rearrangeOrder().then(() => {
                    cb(null, {
                        task: payload.task,
                        allTask: payload.allTask
                    })
                })
            },
            function getNewCount(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: false
                }
                let toDay = false;
                let dateModify = new Date(payload.task.date);
                let oldDate = dateModify.getUTCFullYear() + '-' + ("0" + (dateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + dateModify.getUTCDate()).slice(-2);
                if (!payload.task.is_month && oldDate === moment().format('YYYY-MM-DD')) {
                    toDay = true
                }
                if (payload.task.is_month === true && payload.task.month) {
                    condition.month = payload.task.month
                    condition.is_month = true
                } else {
                    condition.date = new Date(payload.task.date)
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, results) => {
                    if (err) {
                        return callback(err);
                    }

                    let id = ''
                    if (payload.task.is_month === true && payload.task.month) {
                        id = moment(payload.task.month).format('YYYY-MM')
                    } else {
                        let taskDate = new Date(payload.task.date);
                        id = taskDate.getUTCFullYear() + '-' + ("0" + (taskDate.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2)
                    }
                    cb(null, {
                        task: payload.task,
                        updated_details: {
                            id: id,
                            is_month: payload.task.is_month,
                            count: results.length,
                            countColorBG: (toDay && payload.task.is_month === false && results.length > 0) ? 'danger' : 'warning'
                        }
                    })
                })
            },
            function getCountColorBG(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: true
                }
                if (payload.task.is_month === true && payload.task.month) {
                    condition.month = moment().format('DD-MM')
                    condition.is_month = true
                } else {
                    condition.date = {$gt: moment().add(-1, 'days'), $lt: moment()}
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    if (result && payload.updated_details.count === 0 && result.length > 0) {
                        let updated_details = payload.updated_details
                        if (payload.task.is_month === false) {
                            updated_details.countColorBG = 'success'
                        }
                        cb(null, {updated_details: updated_details})
                    } else {
                        cb(null, {updated_details: payload.updated_details})
                    }
                })
            },
            function getUpdatedDate(payload, cb) {
                TaskCollection.findOne({'_id': mongoose.Types.ObjectId(id)}, (err, res) => {
                    if (err) {
                        callback(err);
                    }
                    payload.updated_details.updated_at = res.updated_at
                    cb(null, payload.updated_details);
                });
            }
        ]

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task updated successfully.',
                'data': results,
            });
        });
    }

    swipeTask(user_id, data, callback) {
        const tasks = [
            function updateOrder(cb) {
                const updateOrder = async () => {
                    for (let i = 0; i < data.length; i++) {
                        let val = data[i]
                        await TaskCollection.updateOne({_id: val._id}, {order: val.order}, (err, result) => {
                            if (err) {
                                console.log(err);
                            }
                            console.log(result)
                        })
                    }
                }
                updateOrder().then(() => {
                    cb(null, {
                        message: 'Task order updated.'
                    })
                })
            }
        ]

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task order changed successfully.'
            });
        });
    }

    moveTask(id, user_id, data, callback) {
        let data_is_month = data.is_month.toString();
        let data_month
        if (data.month) {
            data_month = data.month.toString()
        }
        const tasks = [
            function getTaskCount(cb) {
                let condition = ''
                if (data_is_month === 'true' && data_month) {
                    condition = {month: data_month}
                } else {
                    condition = {date: new Date(data.date)}
                }
                TaskCollection.aggregate([
                    {
                        $match: {
                            $and: [
                                {user_id: mongoose.Types.ObjectId(user_id)},
                                condition
                            ]
                        }
                    }
                ]).exec((err, result) => {
                    if (err) {
                        callback(err);
                    }

                    cb(null, {
                        count: result.length
                    });
                });
            },
            function getOldTaskDate(payload, cb) {
                TaskCollection.findOne({_id: mongoose.Types.ObjectId(id)}, (err, res) => {
                    if (err) {
                        callback(err);
                    }
                    if (res) {
                        let resDateModify = new Date(res.date);
                        let resDate = resDateModify.getUTCFullYear() + '-' + ("0" + (resDateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + resDateModify.getUTCDate()).slice(-2);
                        let dataDate = moment(data.date).format('YYYY-MM-DD')
                        if (data.from_finished && data.from_finished.toString() === 'true') {
                            cb(null, {
                                count: payload.count,
                                old_task: res
                            });
                        } else {
                            if ((res.date && data_is_month === 'false' && resDate === dataDate) || (res.month && data_is_month === 'true' && res.month.toString() === data_month)) {
                                return callback({
                                    'message': 'Task cannot move to same date or month.',
                                    'field': 'date/month'
                                });
                            }
                            cb(null, {
                                count: payload.count,
                                old_task: res
                            });
                        }
                    }
                })
            },
            function updateOldTask(payload, cb) {
                let task = {
                    order: payload.count + 1,
                    is_month: data_is_month,
                    updated_at: moment().format('YYYY-MM-DD HH:mm:ss')
                };
                if (data.from_finished && data.from_finished.toString() === 'true') {
                    task.is_completed = false
                }
                if (data_is_month === 'true' && data_month) {
                    task.month = data_month;
                    task.date = undefined;
                } else {
                    task.date = data.date;
                    task.month = undefined;
                }

                TaskCollection.updateOne({'_id': mongoose.Types.ObjectId(id)}, task, (err, res) => {
                    if (err) {
                        callback(err);
                    }
                    cb(null, {
                        count: payload.count,
                        old_task: payload.old_task,
                        updated_new_task: res
                    });
                });
            },
            function rearrangeOrderOldTask(payload, cb) {
                const rearrangeOrder = async () => {
                    let dateOrMonth = ''
                    if (payload.old_task.is_month === true && payload.old_task.month) {
                        dateOrMonth = payload.old_task.month;
                    } else {
                        dateOrMonth = payload.old_task.date
                    }
                    await common.rearrangeOrder(user_id, dateOrMonth, payload.old_task.is_month)
                }
                rearrangeOrder().then(() => {
                    cb(null, {
                        count: payload.count,
                        old_task: payload.old_task,
                        updated_new_task: payload.updated_new_task
                    })
                })
            },
            function getNewCount(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: false
                }
                let toDay = false
                let dateModify = new Date(payload.old_task.date);
                let oldDate = dateModify.getUTCFullYear() + '-' + ("0" + (dateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + dateModify.getUTCDate()).slice(-2);
                if (payload.old_task.date && oldDate === moment().format('YYYY-MM-DD')) {
                    toDay = true
                }
                if (payload.old_task.is_month === true && payload.old_task.month) {
                    condition.month = payload.old_task.month
                    condition.is_month = true
                } else {
                    condition.date = new Date(payload.old_task.date)
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, results) => {
                    if (err) {
                        return callback(err);
                    }

                    let id = ''
                    if (payload.old_task.is_month === true && payload.old_task.month) {
                        id = moment(payload.old_task.month).format('YYYY-MM')
                    } else {
                        let taskDate = new Date(payload.old_task.date);
                        id = taskDate.getUTCFullYear() + '-' + ("0" + (taskDate.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2)
                    }
                    cb(null, {
                        old_task: payload.old_task,
                        updated_details_old: {
                            id: id,
                            is_month: payload.old_task.is_month,
                            count: results.length,
                            countColorBG: (toDay && payload.old_task.is_month === false && results.length > 0) ? 'danger' : 'warning'
                        }
                    })
                })
            },
            function getCountColorBG(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: true
                }
                if (payload.old_task.is_month === true && payload.old_task.month) {
                    condition.month = moment().format('DD-MM')
                    condition.is_month = true
                } else {
                    condition.date = {$gt: moment().add(-1, 'days'), $lt: moment()}
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    if (result && payload.updated_details_old.count === 0 && result.length >= 0) {
                        let updated_details = payload.updated_details_old
                        let dateModify = new Date(payload.old_task.date);
                        let oldDate = dateModify.getUTCFullYear() + '-' + ("0" + (dateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + dateModify.getUTCDate()).slice(-2);
                        if (oldDate === moment().format('YYYY-MM-DD').toString() && payload.old_task.is_month === false) {
                            updated_details.countColorBG = 'success'
                        }
                        cb(null, {updated_details_old: updated_details})
                    } else {
                        cb(null, {updated_details_old: payload.updated_details_old})
                    }
                })
            },
            function updatedNewTask(payload, cb) {
                TaskCollection.findOne({'_id': mongoose.Types.ObjectId(id)}, (err, res) => {
                    if (err) {
                        return callback(err);
                    }
                    cb(null, {
                        updated_details_old: payload.updated_details_old,
                        new_task: res
                    });
                });
            },
            function getNewTaskCount(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: false
                }
                if (payload.new_task.is_month === true && payload.new_task.month) {
                    condition.month = payload.new_task.month
                    condition.is_month = true
                } else {
                    condition.date = new Date(payload.new_task.date)
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, results) => {
                    if (err) {
                        return callback(err);
                    }
                    let toDay = false
                    let dateModify = new Date(payload.new_task.date);
                    let newDate = dateModify.getUTCFullYear() + '-' + ("0" + (dateModify.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + dateModify.getUTCDate()).slice(-2);
                    if (payload.new_task.date && newDate === moment().format('YYYY-MM-DD')) {
                        toDay = true
                    }
                    let id = ''
                    if (payload.new_task.is_month === true && payload.new_task.month) {
                        id = moment(payload.new_task.month).format('YYYY-MM')
                    } else {
                        let taskDate = new Date(payload.new_task.date);
                        id = taskDate.getUTCFullYear() + '-' + ("0" + (taskDate.getUTCMonth() + 1)).slice(-2) + '-' + ("0" + taskDate.getUTCDate()).slice(-2)
                    }
                    cb(null, {
                        new_task: payload.new_task,
                        updated_details_old: payload.updated_details_old,
                        updated_details: {
                            id: id,
                            is_month: payload.new_task.is_month,
                            count: results.length,
                            countColorBG: (toDay && payload.new_task.is_month === false && results.length > 0) ? 'danger' : 'warning'
                        }
                    })
                })
            },
            function getNewTaskCountColorBG(payload, cb) {
                let condition = {
                    user_id: mongoose.Types.ObjectId(user_id),
                    is_completed: true
                }
                if (payload.new_task.is_month === true && payload.new_task.month) {
                    condition.month = moment().format('DD-MM')
                    condition.is_month = true
                } else {
                    condition.date = {$gt: moment().add(-1, 'days'), $lt: moment()}
                    condition.is_month = false
                }
                TaskCollection.find(condition, (err, result) => {
                    if (err) {
                        return callback(err);
                    }
                    if (result && payload.updated_details.count === 0 && result.length >= 0) {
                        let updated_details = payload.updated_details
                        if (payload.new_task.is_month === false) {
                            updated_details.countColorBG = 'success'
                        }
                        cb(null, {
                            updated_details_old: payload.updated_details_old,
                            updated_details: updated_details
                        })
                    } else {
                        cb(null, {
                            updated_details_old: payload.updated_details_old,
                            updated_details: payload.updated_details
                        })
                    }
                })
            }
        ]

        async.waterfall(tasks, (err, results) => {
            if (err) {
                return callback(err);
            }

            return callback(false, {
                'message': 'Task moved successfully.',
                'data': results
            });
        });
    }

    deleteTag(id, callback) {
        TagCollection.deleteOne({_id: mongoose.Types.ObjectId(id)}, (err, res) => {
            if (err) {
                return callback(err);
            }

            if (res) {
                return callback(false, {
                    'message': 'Tag deleted successfully.'
                });
            }
        })
    }
}

module.exports = TaskModel;
