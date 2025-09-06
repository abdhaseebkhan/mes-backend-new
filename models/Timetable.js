const mongoose = require("mongoose");

const TimetableSchema = new mongoose.Schema({
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  day: { type: String, required: true }, // e.g., 'Monday'
  periods: [
    {
      subject: String,
      startTime: String,
      endTime: String,
      teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }
  ],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });


module.exports = mongoose.model("Timetable", TimetableSchema);

