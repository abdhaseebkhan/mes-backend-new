const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  contact: { type: String },
  imageUrl: { type: String , required: true},
}, { timestamps: true });

const Donor = mongoose.model("Donor", donorSchema);
module.exports = Donor;
