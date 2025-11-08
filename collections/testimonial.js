const mongoose = require('mongoose');

const testimonialSchema = mongoose.Schema(
    {     
      name: {type: String, required: true},
      designation: {type: String},
      email: {type: String},
      mobile: {type: Number},
      rating: {type: Number},
      description: {type: String},
      featured: {type: Boolean},
      image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Testimonial = mongoose.model('Testimonial', testimonialSchema);

module.exports = Testimonial;