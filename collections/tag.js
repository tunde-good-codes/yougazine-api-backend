const mongoose = require('mongoose');
const config = require('./../config');
const dbURL = config.db.url;

mongoose.connect(dbURL, {
    useUnifiedTopology: true,
    useCreateIndex: true,
    useNewUrlParser: true
});
const Schema = mongoose.Schema;

let tagSchema = new Schema({
    task_id: {type: Schema.Types.ObjectId, ref: 'Task'},
    tag: {type: String, required: true},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let TagCollection = mongoose.model('Tag', tagSchema);

module.exports = TagCollection;
