const mongoose = require('mongoose');

const qualitySchema = mongoose.Schema(
    {     
      name: {type: String, required: true},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Quality = mongoose.model('Quality', qualitySchema);

module.exports = Quality;