const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true
    },
    last_name: {
      type: String
    },
    email: { type: String, required: true, unique: true },
    mobile: {
      type: String
    },
    password: {
      type: String
    },
    role: {
      type: String
    },
    is_verified: {
      type: Boolean,
      default: false
    },
    activation_code: {
      type: String
    },
    profile_image: {
      type: String
    },
    isGoogleSignIn: {
      type: Boolean,
      default: false
    },
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
