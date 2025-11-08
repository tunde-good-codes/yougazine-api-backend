const mongoose = require('mongoose');

const enuirySchema = mongoose.Schema(
    {
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      type: {type: String},
      pages: {type: Number},
      quantity: {type: Number},
      first_name: {type: String, required: true},
      last_name: {type: String},
      email: {type: String},
      mobile: {type: String, required: true},
      country: {type: String},
      state: {type: String},
      city: {type: String},
      address: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const enquiry = mongoose.model('enquiry', enuirySchema);

module.exports = enquiry;