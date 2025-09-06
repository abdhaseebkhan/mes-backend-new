const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  date: {
    type: String,
    default: () => new Date().toISOString().split('T')[0], // Auto-fill if not provided
  },
  category: {
    type: String,
    enum: ['General', 'Exam', 'Holiday', 'Urgent'],
    default: 'General',
  },
}, { timestamps: true });

module.exports = mongoose.model('Announcement', announcementSchema);
