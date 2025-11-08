const mongoose = require('mongoose');

const aboutusSchema = mongoose.Schema(
    {     
      title: {type: String, required: true},
      description: {type: String},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Aboutus = mongoose.model('about_us', aboutusSchema);

module.exports = Aboutus;