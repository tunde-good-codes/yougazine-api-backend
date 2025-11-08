const mongoose = require('mongoose');

const pageSchema = mongoose.Schema(
    {     
      value: {type: Number, required: true},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Page = mongoose.model('Page', pageSchema);

module.exports = Page;