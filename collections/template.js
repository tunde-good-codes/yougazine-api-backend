const mongoose = require('mongoose');

const templateSchema = mongoose.Schema({
  category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'category' },
  name: { type: String, unique: true, required: true },
  slug: { type: String, required: true },
  cover_image: { type: String },
  short_description: { type: String },
  details: { type: String },
  production_time: { type: String },
  rating: { type: Number },
  featured: { type: Boolean },
  pdf_file: { type: String },
  paper_size: { type: String },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const Template = mongoose.model('Template', templateSchema);

module.exports = Template;
