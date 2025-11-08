const mongoose = require('mongoose');

const commentSchema = mongoose.Schema(
    {      
      draft_id: {type: mongoose.Schema.Types.ObjectId, ref: 'created_files'},
      x_coordinate: {type: String},
      y_coordinate: {type: String},
      comment: {type: String},
      status: {type: String, default: 'submitted'},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Comment = mongoose.model('Comment', commentSchema);

module.exports = Comment;