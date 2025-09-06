const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  imageUrl: { type: String, required: true }, // only path/url stored
});

module.exports = mongoose.model("Banner", bannerSchema);
