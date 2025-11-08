const mongoose = require('mongoose');

const OrderItemsModel = new mongoose.Schema(
  {
    category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'category' },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    cover_image: { type: String },
    short_description: { type: String },
    details: { type: String },
    production_time: { type: String },

    featured: { type: Boolean },
    pdf_file: { type: String },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    templateCoverName: {
      type: String,
      required: true
    },
    pages: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page'
    },
    quantities: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quantity'
    },
    size: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Size'
    },
    price: {
      type: Number,
      required: true
    },
    orderType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OrderType'
    },
    binding: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Binding'
    }
  },
  {
    timestamps: true
  }
);

const OrderItemModel = mongoose.model('OrderItem', OrderItemsModel);

module.exports = OrderItemModel;
