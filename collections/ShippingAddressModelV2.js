const mongoose = require('mongoose');

const ShippingAddressSchema = new mongoose.Schema({
  country: {
    type: String,
    required: true
  },
  streetAddress: {
    type: String,
    required: true
  },
  streetAddress2: {
    type: String
  },
  city: {
    type: String,
    required: true
  },
  stateProvinceRegion: {
    type: String,
    required: true
  },
  zipPostalCode: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

const ShippingAddressModel = mongoose.model(
  'ShippingAddressV2',
  ShippingAddressSchema
);

module.exports = ShippingAddressModel;
