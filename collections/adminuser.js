const mongoose = require('mongoose');

const adminuserSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isResetPassword: { type: Boolean, default: false },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    incorrectPasswordCount: { type: Number, default: 0 },
    isBlocked: { type: Boolean, default: false },
    isMFAEnabled: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
);

const adminUser = mongoose.model('admin_user', adminuserSchema);

module.exports = adminUser;
