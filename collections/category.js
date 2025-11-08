const mongoose = require('mongoose');

const categorySchema = mongoose.Schema(
    {     
      name: {type: String, required: true},
      slug: {type: String, unique : true},
      subtitle: {type: String, required: true},
      description: {type: String, required: true},
      icon_image: {type: String},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;