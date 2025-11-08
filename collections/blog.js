const mongoose = require('mongoose');

const blogSchema = mongoose.Schema(
    {     
      title: {type: String, required: true},
      slug: {type: String, unique : true},
      description: {type: String},
      category_id: {type: mongoose.Schema.Types.ObjectId, ref: 'blog_categories'},
      image: {type: String},
      author: {type: mongoose.Schema.Types.ObjectId, ref: 'users'},
      created_at: {type: Date},
      updated_at: {type: Date}

    }
);

const Blog = mongoose.model('Blog', blogSchema);

module.exports = Blog;