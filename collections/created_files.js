const mongoose = require('mongoose');

const createdfilesSchema = mongoose.Schema(
    {
      orderitem_id: {type: mongoose.Schema.Types.ObjectId, ref: 'order_items'},
      pdf_file: {type: String},
      comment: {type: String},
      status: {type: String, default: 'draft'},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Createdfiles = mongoose.model('created_files', createdfilesSchema);

module.exports = Createdfiles;