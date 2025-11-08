const mongoose = require('mongoose');
const config = require('./../config');
const dbURL = config.db.url;

mongoose.connect(dbURL, {
    useUnifiedTopology: true,
    useCreateIndex: true,
    useNewUrlParser: true
});
const Schema = mongoose.Schema;

let labelSchema = new Schema({
    user_id: {type: Schema.Types.ObjectId, ref: 'User'},
    label: {type: String},
    is_month: {type: Boolean, default: false},
    month: {type: String},
    date: {type: Date},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let LabelCollection = mongoose.model('Label', labelSchema);

module.exports = LabelCollection;
