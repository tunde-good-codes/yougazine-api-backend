const mongoose = require('mongoose');

const faqSchema = mongoose.Schema(
    {     
      question: {type: String, required: true},
      answer: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Faq = mongoose.model('Faq', faqSchema);

module.exports = Faq;