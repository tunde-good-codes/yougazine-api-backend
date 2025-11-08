const mongoose = require('mongoose');

const projectSchema = mongoose.Schema(
    {
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      name: {type: String},
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      orderitem_id: {type: mongoose.Schema.Types.ObjectId, ref: 'order_items'},
      status: {type: String, default: 'draft'},
      event_date: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;