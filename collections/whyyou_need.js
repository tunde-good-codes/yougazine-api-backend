const mongoose = require('mongoose');

const whyyouneedSchema = mongoose.Schema(
    {     
      title: {type: String, required: true},
      description: {type: String},
      image: {type: String},
      pdf_file: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Whyyouneed = mongoose.model('whyyou_need', whyyouneedSchema);

module.exports = Whyyouneed;