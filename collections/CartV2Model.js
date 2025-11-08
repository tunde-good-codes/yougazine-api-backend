const mongoose = require('mongoose');

const CartV2Schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template',
      required: true
    },
    templateCover: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TemplateCover',
      required: true
    }
  },
  {
    timestamps: true
  }
);

const CartV2Model = mongoose.model('CartV2', CartV2Schema);

module.exports = CartV2Model;
