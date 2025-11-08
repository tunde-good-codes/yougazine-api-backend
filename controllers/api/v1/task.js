'use strict';
const {Response, HttpCodes} = require('./../../../helpers/response');
const TaskModel = require('./../../../models/api/v1/task');
const DashboardModel = require('./../../../models/api/v1/dashboard');

class TaskController {
    /**
     * User API Middleares
     */
    constructor() {
        this.listTask = this.listTask.bind(this);
        this.addTask = this.addTask.bind(this);
        this.editTask = this.editTask.bind(this);
        this.deleteTag = this.deleteTag.bind(this);
        this.moveTask = this.moveTask.bind(this);
        this.doneTask = this.doneTask.bind(this);
        this.deleteTask = this.deleteTask.bind(this);
        this.finishedTask = this.finishedTask.bind(this);
        this.allUserTasks = this.allUserTasks.bind(this);
        this.swipeTask = this.swipeTask.bind(this);
        this.task = new TaskModel();
        this.dashboard = new DashboardModel();
    }

    /**
     * List Task
     * @param req
     * @param res
     */
    listTask(req, res) {
        let response = new Response(req, res);
        this.task.listTask(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Move Task
     * @param req
     * @param res
     */
    moveTask(req, res) {
        let response = new Response(req, res);
        this.task.moveTask(req.params.id, req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Swipe Task
     * @param req
     * @param res
     */
    swipeTask(req, res) {
        let response = new Response(req, res);
        this.task.swipeTask(req.user.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Mark As Done Task
     * @param req
     * @param res
     */
    doneTask(req, res) {
        let response = new Response(req, res);
        this.task.doneTask(req.user.id, req.params.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        })
    }

    /**
     * Delete Task
     * @param req
     * @param res
     */
    deleteTask(req, res) {
        let response = new Response(req, res);
        this.task.deleteTask(req.user.id, req.params.id, req.body, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        })
    }

    /**
     * Finished Task
     * @param req
     * @param res
     */
    finishedTask(req, res) {
        let response = new Response(req, res);
        this.task.finishedTask(req.user.id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        })
    }

    /**
     * Add Task
     * @param req
     * @param res
     */
    addTask(req, res) {
        let response = new Response(req, res);
        this.task.addTask(req.user.id, req.body, req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Add Task
     * @param req
     * @param res
     */
    editTask(req, res) {
        let response = new Response(req, res);
        this.task.editTask(req.user.id, req.params.id, req.body, req.files, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Delete Tag
     * @param req
     * @param res
     */
    deleteTag(req, res) {
        let response = new Response(req, res);
        this.task.deleteTag(req.params.id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }

    /**
     * Add Task
     * @param req
     * @param res
     */
    allUserTasks(req, res) {
        let response = new Response(req, res);
        this.task.allUserTasks(req.params.id, (error, result) => {
            if (error) {
                response.status(HttpCodes.OK).message(error.message).success(false).error(error.field, error.message).send();
            } else {
                response.status(HttpCodes.OK).data(result.data).message(result.message).success(true).send();
            }
        });
    }
}

module.exports = TaskController;
