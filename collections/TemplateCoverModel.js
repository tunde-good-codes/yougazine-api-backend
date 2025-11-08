const mongoose = require('mongoose');

const TemplateCoverSchema = new mongoose.Schema(
  {
    name: {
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

const TemplateCoverModel = mongoose.model('TemplateCover', TemplateCoverSchema);

module.exports = TemplateCoverModel;
