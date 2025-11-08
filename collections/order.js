const mongoose = require('mongoose');

const orderSchema = mongoose.Schema(
    {
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      tracking_id: {type: String},
      total_amount: {type: Number, required: true},
      // promo_code: {type: mongoose.Schema.Types.ObjectId, ref: 'promo_codes'},
      promo_code: {type: String},
      promo_code_discount: {type: Number},
      // shipping_method: {type: mongoose.Schema.Types.ObjectId, ref: 'shipping_methods'},
      shipping_method: {type: String},
      shipping_amount: {type: Number},
      shipping_address: {type: String},
      final_amount: {type: Number},
      payment_method: {type: String},
      status: {type: String},
      paid_amount: {type: Number},
      project_name: {type: String},
      event_date: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;