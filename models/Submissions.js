const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: String,          // For text submissions
  fileUrl: String,          // For file uploads (optional)
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  grade: Number,
  feedback: String,
});

module.exports = mongoose.model('Submission', submissionSchema);
