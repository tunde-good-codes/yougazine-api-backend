const mongoose = require('mongoose');

const typeSchema = mongoose.Schema(
    {     
      name: {type: String, required: true},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Type = mongoose.model('Type', typeSchema);

module.exports = Type;