const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const ShareDesignSchema = new mongoose.Schema({
  title: {
    type: String,
    default: "",
  },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  file: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    default: "",
  },
  thumbnail: {
    type: String,
    required: true,
    unique: true,
  },
  image: {
    type: String,
    required: true,
    unique: true,
  },
  fileType: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
  },
  uploadedBy: {
    type: String,
    required: true,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  isDownloadable: {
    type: Boolean,
    default: false,
  },
  category: {
    type: String,
    default: "",
  },
  schedule: {
    type: String,
    default: "",
  },
  passwordProtect: {
    type: String,
    default: "",
  },
  password: {
    type: String,
    default: "",
  },
  url: {
    type: String,
    default: "",
  },
  removeAds: {
    type: Boolean,
    default: false,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  comments: [CommentSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Adding a pre-save hook to update the 'updatedAt' field
ShareDesignSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("ShareDesign", ShareDesignSchema);
