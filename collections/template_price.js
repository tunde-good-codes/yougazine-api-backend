const mongoose = require("mongoose");

const templatepriceSchema = mongoose.Schema({
  template_id: { type: mongoose.Schema.Types.ObjectId, ref: "Template" },
  type: { type: mongoose.Schema.Types.ObjectId, ref: "Type" },
  pages: { type: mongoose.Schema.Types.ObjectId, ref: "Page" },
  quantity: { type: mongoose.Schema.Types.ObjectId, ref: "Quantity" },
  quality: { type: mongoose.Schema.Types.ObjectId, ref: "Quality" },
  binding: { type: mongoose.Schema.Types.ObjectId, ref: "Binding" },
  size: { type: mongoose.Schema.Types.ObjectId, ref: "Size" },
  price: { type: Number },
  weight: { type: Number },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const TemplatePrice = mongoose.model("template_price", templatepriceSchema);

module.exports = TemplatePrice;
