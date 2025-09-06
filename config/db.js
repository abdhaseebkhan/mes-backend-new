const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Pick Atlas from .env
    const uri = process.env.MONGO_URI_ATLAS;

    if (!uri) {
      throw new Error("MongoDB connection string (MONGO_URI_ATLAS) is missing in .env");
    }

    await mongoose.connect(uri);

    console.log("✅ MongoDB Atlas Connected");
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
