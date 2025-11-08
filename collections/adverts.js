const mongoose = require("mongoose");

const advertsSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  file: {
    type: String,
    required: true,
  },
  type: {
    type: String,
  },
  redirectUrl: {
    type: String,
    required: true,
  },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const AdvertsSchema = mongoose.model("adverts", advertsSchema);

module.exports = AdvertsSchema;
