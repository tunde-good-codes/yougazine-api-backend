const mongoose = require('mongoose');

const cartSchema = mongoose.Schema(
    {
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      quantity: {type: Number, required: true},
      paper_size: {type: String},
      pages: {type: String},
      paper_type: {type: String},
      purpose_of_design: {type: String},
      design_description: {type: String},
      any_specific_design_idea: {type: Boolean},
      idea_design_file: {type: String},
      images: {type: String},
      other_notes: {type: String},
      price: {type: Number, required: true},
      total_price: {type: Number, required: true},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;