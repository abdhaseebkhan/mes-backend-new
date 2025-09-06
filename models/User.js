const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },

  phone: {
    type: String,
    required: true,
    match: /^\+\d{1,4}[0-9]{6,14}$/, 
  },

  password: {
    type: String,
    required: true,
  },

  role: {
    type: String,
    enum: ["student", "teacher", "admin", "parent"],
    default: "student",
  },

  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: function () {
      return this.role === "student" || this.role === "teacher";
    },
  },

  children: [
    {
      childId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    },
  ],

  profileImage: {
    type: String,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

  resetToken: String,
  resetTokenExpiration: Date,
});

module.exports = mongoose.model("User", userSchema);
