const mongoose = require('mongoose');

const templateimagesSchema = mongoose.Schema(
    {
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const TemplateImages = mongoose.model('template_images', templateimagesSchema);

module.exports = TemplateImages;