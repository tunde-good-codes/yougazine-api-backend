const mongoose = require('mongoose');

const promocodesSchema = mongoose.Schema(
    {
        promo_code: {type: String, required: true, unique: true },
        category_id: {type: mongoose.Schema.Types.ObjectId, ref: 'category'},
        type: {type: String},
        minimum_cart_amount: {type: Number},
        percentage: {type: Number},
        discount_amount: {type: Number},
        maximum_discount_amount: {type: Number},
        created_at: {type: Date},
        updated_at: {type: Date}
    }
);

const PromoCodes = mongoose.model('promo_codes', promocodesSchema);

module.exports = PromoCodes;