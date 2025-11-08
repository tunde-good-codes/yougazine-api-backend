const mongoose = require('mongoose');

const sizeSchema = mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String },
  created_at: { type: Date },
  updated_at: { type: Date }
});

const Size = mongoose.model('Size', sizeSchema);

module.exports = Size;
