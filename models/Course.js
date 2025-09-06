const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: true,
  },

  // Assigned teacher
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  // Optional: Course code for easy reference
  code: {
    type: String,
    unique: true,
    sparse: true, // Allows null values while keeping uniqueness
    trim: true,
  },

  // Optional: syllabus/topics list
  syllabus: [
    {
      topic: String,
      description: String,
    },
  ],

  // Status to track course lifecycle
  status: {
    type: String,
    enum: ["active", "archived", "upcoming"],
    default: "active",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Course", courseSchema);
