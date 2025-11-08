const mongoose = require('mongoose');

const reviewSchema = mongoose.Schema(
    {
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      description: {type: String},
      rating: {type: Number},
      title: {type: String},
      name: {type: String},
      status: {type: String, default: 'pending'},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;