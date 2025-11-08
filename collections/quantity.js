const mongoose = require('mongoose');

const quantitySchema = mongoose.Schema(
    {     
      value: {type: Number, required: true},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Quantity = mongoose.model('Quantity', quantitySchema);

module.exports = Quantity;