const mongoose = require('mongoose');

const projectfilesSchema = mongoose.Schema(
    {     
      projectfolder_id: {type: mongoose.Schema.Types.ObjectId, ref: 'project_folders'},
      project_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Project'},
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      image: {type: String},
      file_type: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const ProjectFiles = mongoose.model('project_files', projectfilesSchema);

module.exports = ProjectFiles;