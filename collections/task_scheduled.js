const mongoose = require('mongoose');
const config = require('./../config');
const dbURL = config.db.url;

mongoose.connect(dbURL, {
    useUnifiedTopology: true,
    useCreateIndex: true,
    useNewUrlParser: true
});
const Schema = mongoose.Schema;

let taskSchema = new Schema({
    
    user_id: {type: Schema.Types.ObjectId, ref: 'User'},
    task_id: {type: Schema.Types.ObjectId, ref: 'Task'},
    baseTask_id: {type: Schema.Types.ObjectId, ref: 'Task'},
    scheduled: {type: String},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let TaskScheduledCollection = mongoose.model('Task_Scheduled', taskSchema);

module.exports = TaskScheduledCollection;
