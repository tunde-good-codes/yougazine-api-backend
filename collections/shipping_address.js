const mongoose = require("mongoose");

const shippingaddressSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  first_name: { type: String },
  last_name: { type: String },
  name: { type: String, required: true },
  email: { type: String, required: true },
  country: { type: String },
  state: { type: String },
  city: { type: String },
  address: { type: String, required: true },
  addressType: { type: String },
  pincode: { type: String, required: true },
  phone: { type: String },
  latitude: { type: String },
  longitude: { type: String },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const shippingAddress = mongoose.model(
  "shipping_address",
  shippingaddressSchema
);

module.exports = shippingAddress;
