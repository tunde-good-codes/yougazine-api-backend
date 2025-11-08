const mongoose = require('mongoose');

const projectFolderSchema = mongoose.Schema(
    {
      project_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Poject'},
      name: {type: String},
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      status: {type: String, default: 'draft'},
      parent_folder: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const ProjectFolder = mongoose.model('project_folders', projectFolderSchema);

module.exports = ProjectFolder;