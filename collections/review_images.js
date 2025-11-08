const mongoose = require('mongoose');

const reviewimagesSchema = mongoose.Schema(
    {
      review_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Review'},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const ReviewImages = mongoose.model('review_images', reviewimagesSchema);

module.exports = ReviewImages;