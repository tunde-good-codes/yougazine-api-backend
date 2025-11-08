const mongoose = require('mongoose');

const wishlistSchema = mongoose.Schema(
    {
      user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      template_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Template'},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const WishList = mongoose.model('wish_lists', wishlistSchema);

module.exports = WishList;