const mongoose = require('mongoose');
const config = require('./../config');
const dbURL = config.db.url;

mongoose.connect(dbURL, {
    useUnifiedTopology: true,
    useCreateIndex: true,
    useNewUrlParser: true
});
const Schema = mongoose.Schema;

let subscriptionSchema = new Schema({
    user_id: {type: Schema.Types.ObjectId, ref: 'User'},
    plan_id: {type: Schema.Types.ObjectId, ref: 'Plan'},
    plan_identifier: {type: String},
    expiry_date: {type: Date, required: true},
    platform : {type: String},
    receipt : {type: JSON},
    status: {type: String, enum: ['active', 'inactive']},
    created_at: {type: Date},
    updated_at: {type: Date}
});

let SubscriptionCollection = mongoose.model('Subscription', subscriptionSchema);

module.exports = SubscriptionCollection;
