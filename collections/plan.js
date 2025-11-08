const mongoose = require('mongoose');
const config = require('./../config');
const dbURL = config.db.url;

mongoose.connect(dbURL, {
    useUnifiedTopology: true,
    useCreateIndex: true,
    useNewUrlParser: true
});
const Schema = mongoose.Schema;

let planSchema = new Schema({
    title: {type: String, required: true},
    identifier: {type: String, required: true},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let PlanCollection = mongoose.model('Plan', planSchema);

module.exports = PlanCollection;
