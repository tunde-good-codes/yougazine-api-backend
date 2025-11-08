const mongoose = require('mongoose');
const config = require('./../config');
const dbURL = config.db.url;

mongoose.connect(dbURL, {
    useUnifiedTopology: true,
    useCreateIndex: true,
    useNewUrlParser: true
});
const Schema = mongoose.Schema;

let taskFileSchema = new Schema({
    task_id: {type: Schema.Types.ObjectId, ref: 'Task'},
    file: {type: String, required: true},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let TaskFileCollection = mongoose.model('TaskFile', taskFileSchema);

module.exports = TaskFileCollection;
