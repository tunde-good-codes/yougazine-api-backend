const mongoose = require('mongoose');

const templateFolderSchema = mongoose.Schema(
    {
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      name: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const TemplateFolder = mongoose.model('TemplateFolder', templateFolderSchema);

module.exports = TemplateFolder;