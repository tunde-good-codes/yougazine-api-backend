const mongoose = require('mongoose');

const shippingmethodSchema = mongoose.Schema(
    {
      name: {type: String, required: true, unique: true},
      delivery_time: {type: String},
      fee: {type: Number},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const ShippingMethod = mongoose.model('shipping_methods', shippingmethodSchema);

module.exports = ShippingMethod;