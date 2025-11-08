const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    otp: {
      type: String,
      required: true
    },
    activity: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const OtpModel = mongoose.model('Otp', otpSchema);

module.exports = OtpModel;
