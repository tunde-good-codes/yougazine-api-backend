const mongoose = require('mongoose');

const CartV2Schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      required: true,
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

const CartV2Model = mongoose.model('CartV2', CartV2Schema);

module.exports = CartV2Model;
