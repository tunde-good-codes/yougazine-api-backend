const mongoose = require('mongoose');

const bindingSchema = mongoose.Schema(
    {     
      name: {type: String, required: true},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Binding = mongoose.model('Binding', bindingSchema);

module.exports = Binding;