const mongoose = require('mongoose');

const bannerSchema = mongoose.Schema(
    {     
      title: {type: String, required: true},
      description: {type: String},
      video: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Banner = mongoose.model('Banner', bannerSchema);

module.exports = Banner;