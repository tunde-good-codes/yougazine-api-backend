const mongoose = require('mongoose');

const blogcategoriesSchema = mongoose.Schema(
    {     
      name: {type: String, required: true},      
      slug: {type: String, unique : true},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const BlogCategory = mongoose.model('blog_categories', blogcategoriesSchema);

module.exports = BlogCategory;