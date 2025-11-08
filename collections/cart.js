const mongoose = require('mongoose');

const cartSchema = mongoose.Schema(
    {
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      //quantity: {type: Number, required: true},
      // quality: {type: String},
      // pages: {type: String},
      // type: {type: String},
      // binding: {type: String},
      project_id: {type: String},
      // project_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Project'},
      // price: {type: Number, required: true},
      price_id: {type: mongoose.Schema.Types.ObjectId, ref: 'template_prices', required: true},
      project_name: {type: String},
      event_date: {type: String},
      express_delivery: {type: Boolean, default: false},
      remove_logo: {type: Boolean, default: false},
      shipping_method: {type: String},
      shipping_amount: {type: Number},
      shipping_address: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;