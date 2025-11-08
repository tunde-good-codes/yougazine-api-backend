const mongoose = require("mongoose");

const orderitemsSchema = mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  template_id: { type: mongoose.Schema.Types.ObjectId, ref: "Template" },
  quantity: { type: Number, required: true },
  //paper_size: {type: String},
  quality: { type: String },
  pages: { type: String },
  //paper_type: {type: String},
  type: { type: String },
  binding: { type: String },
  size: { type: String },
  // purpose_of_design: {type: String},
  // design_description: {type: String},
  // any_specific_design_idea: {type: Boolean},
  // idea_design_file: {type: String},
  // images: {type: String},
  // other_notes: {type: String},
  price: { type: Number, required: true },
  weight: { type: Number },
  //total_price: {type: Number, required: true},
  express_delivery: { type: Boolean },
  remove_logo: { type: Boolean },
  shipping_method: { type: String },
  shipping_amount: { type: Number },
  shipping_address: { type: String },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const OrderItems = mongoose.model("order_items", orderitemsSchema);

module.exports = OrderItems;
