const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  completedAssignments: {
    type: Number,
    default: 0,
  },
  totalAssignments: {
    type: Number,
    default: 0,
  },
  assignmentGrades: [
    {
      assignment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
      },
      grade: {
        type: Number,
        default: 0,
      },
    },
  ],
  quizzes: [
    {
      quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
      },
      marksObtained: {
        type: Number,
        default: 0,
      },
      totalMarks: {
        type: Number,
        default: 0,
      },
    },
  ],
  percentage: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Pre-save hook to calculate overall percentage
progressSchema.pre('save', function (next) {
  const totalAssignmentGrades = this.assignmentGrades.reduce((sum, a) => sum + (a.grade || 0), 0);
  const totalAssignmentMax = this.totalAssignments || 1;

  const totalQuizGrades = this.quizzes.reduce((sum, q) => sum + (q.marksObtained || 0), 0);
  const totalQuizMax = this.quizzes.reduce((sum, q) => sum + (q.totalMarks || 0), 0) || 1;

  const assignmentsPercent = (totalAssignmentGrades / totalAssignmentMax) * 100;
  const quizzesPercent = (totalQuizGrades / totalQuizMax) * 100;

  // Weighted average (50% assignments, 50% quizzes)
  this.percentage = Math.round((assignmentsPercent + quizzesPercent) / 2);

  next();
});

// Index for faster lookup by student and course
progressSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
  