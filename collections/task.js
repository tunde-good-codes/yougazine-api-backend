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
    description: {type: String, required: true},
    order: {type: Number},
    date: {type: Date},
    month: {type: String},
    is_month: {type: Boolean, default: false},
    is_completed: {type: Boolean, default: false},
    is_old: {type: Boolean, default: false},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let TaskCollection = mongoose.model('Task', taskSchema);

module.exports = TaskCollection;
