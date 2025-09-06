import mongoose from 'mongoose';

const teacherAssignmentSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // assuming your teachers are in the User collection
    required: true,
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  assignedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('TeacherAssignment', teacherAssignmentSchema);
