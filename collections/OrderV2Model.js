const mongoose = require('mongoose');
const OrderV2Schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    shippingPrice: {
      type: Number,
      required: true
    },
    totalAmount: {
      type: Number,
      required: true
    },
    orderItems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OrderItem',
        required: true
      }
    ],
    status: {
      type: String,
      default: 'pending'
    },
    sessionId: {
      type: String
    },
    receipt: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

const OrderV2Model = mongoose.model('OrderV2', OrderV2Schema);

module.exports = OrderV2Model;
