const mongoose = require('mongoose');
const Progress = require('./Progress'); // Import Progress model

const resultSchema = new mongoose.Schema({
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
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
  },
  marksObtained: {
    type: Number,
    required: true,
  },
  totalMarks: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

// After saving a result, update the student's progress automatically
resultSchema.post('save', async function (doc, next) {
  try {
    const progress = await Progress.findOne({
      student: doc.student,
      course: doc.course,
    });

    if (progress) {
      // Check if this quiz is already recorded in progress
      const existingQuizIndex = progress.quizzes.findIndex(q => q.quiz.toString() === doc.quiz.toString());

      if (existingQuizIndex !== -1) {
        // Update marks if already exists
        progress.quizzes[existingQuizIndex].marksObtained = doc.marksObtained;
        progress.quizzes[existingQuizIndex].totalMarks = doc.totalMarks;
      } else {
        // Push new quiz entry
        progress.quizzes.push({
          quiz: doc.quiz,
          marksObtained: doc.marksObtained,
          totalMarks: doc.totalMarks,
        });
      }

      await progress.save(); // This triggers percentage recalculation
    }
    next();
  } catch (error) {
    console.error('Error updating progress after result save:', error);
    next(error);
  }
});

module.exports = mongoose.model('Result', resultSchema);
