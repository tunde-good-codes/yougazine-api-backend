const mongoose = require('mongoose');

const ProjectAssetSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true
    },
    asset: {
      type: String,
      ref: 'Template',
      required: false
    }
  },
  {
    timestamps: true
  }
);

const ProjectAssetModel = mongoose.model('ProjectAsset', ProjectAssetSchema);

module.exports = ProjectAssetModel;
