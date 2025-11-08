const mongoose = require('mongoose');

const orderTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    image: { type: String }
  },
  {
    timestamps: true
  }
);

const OrderType = mongoose.model('OrderType', orderTypeSchema);

module.exports = OrderType;
