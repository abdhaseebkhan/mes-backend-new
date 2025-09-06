const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Class = require('../models/Class');
const Timetable = require('../models/Timetable');
const Progress = require('../models/Progress');
const User = require('../models/User');
const Announcement = require('../models/Announcement');
const Enrollment = require('../models/Enrollment');
const Attendance = require('../models/Attendance');
const progressSchema = require('../models/Progress');
const FeeStatus = require('../models/FeeStatus');
const Submission = require('../models/Submissions');

exports.getStudentCourses = async (req, res) => {
  try {
    const studentId = req.user.id;

    const enrollments = await Enrollment.find({ student: studentId }).populate('course');

    const data = await Promise.all(enrollments.map(async (enroll) => {
      const course = enroll.course;

      // Total classes for this course
      const totalClasses = await Attendance.countDocuments({ course: course._id });

      // Count attended
      const attendedClasses = await Attendance.countDocuments({
        course: course._id,
        'records.student': studentId,
        'records.status': 'present',
      });

      const attendancePercentage = totalClasses > 0
        ? ((attendedClasses / totalClasses) * 100).toFixed(1)
        : '0';

      const report = await progressSchema.findOne({ course: course._id, student: studentId });

      return {
        courseId: course._id,
        courseName: course.name,
        attendance: `${attendancePercentage}%`,
        marks: report ? report.marks : 'Not Available',
        grade: report ? report.grade : 'N/A',
      };
    }));

    res.json({ courses: data });

  } catch (error) {
    console.error('Get student courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


// ==================== Course Management ====================

exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get enrolled courses for a student
exports.getEnrolledCourses = async (req, res) => {
  const studentId = req.user.userId;

  try {
    const enrollments = await Enrollment.find({ student: studentId }).populate({
      path: 'course',
      populate: { path: 'instructor', select: 'name email' },
    });

    const courses = enrollments.map(e => e.course);
    res.json(courses);
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getStudentCourses = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Find courses the student is enrolled in
    const enrollments = await Enrollment.find({ student: studentId }).populate('course');

    const data = await Promise.all(enrollments.map(async (enroll) => {
      const course = enroll.course;

      // Attendance percentage
      const totalClasses = await Attendance.countDocuments({ course: course._id });
      const attendedClasses = await Attendance.countDocuments({
        course: course._id,
        'records.student': studentId,
        'records.status': 'present',
      });
      const attendancePercentage = totalClasses > 0
        ? ((attendedClasses / totalClasses) * 100).toFixed(1)
        : '0';

      // Progress report
      const report = await ReportCard.findOne({ course: course._id, student: studentId });

      return {
        courseId: course._id,
        courseName: course.name,
        attendance: `${attendancePercentage}%`,
        marks: report ? report.marks : 'Not Available',
        grade: report ? report.grade : 'N/A',
      };
    }));

    res.json({ courses: data });

  } catch (error) {
    console.error('Get student courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
// Get single course
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new course
exports.createCourse = async (req, res) => {
  try {
    const { name, classId, teacher, code, syllabus } = req.body;

    // Create course
    const newCourse = await Course.create({
      name,
      classId,
      teacher,
      code,
      syllabus,
    });

    // Add course ID to the class's courses array
    await Class.findByIdAndUpdate(classId, {
      $push: { courses: newCourse._id }
    });

    res.status(201).json({
      message: 'Course created successfully',
      course: newCourse
    });

  } catch (err) {
    console.error('Error creating course:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCoursesByClassId = async (req, res) => {
  const { classId } = req.params;

  if (!classId) {
    return res.status(400).json({ message: "classId is required" });
  }

  try {
    const courses = await Course.find({ classId });
    res.json(courses);
  } catch (err) {
    console.error("Error fetching courses:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update course
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.courseId, req.body, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course updated', course });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete course
exports.deleteCourse = async (req, res) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.courseId);
    if (!deleted) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ==================== Assignment Management ====================

exports.getAllAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find();
    res.json(assignments);
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAssignmentsByCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const assignments = await Assignment.find({ course: courseId });

    res.status(200).json(assignments); // Send empty array if none
  } catch (error) {
    console.error('Error fetching assignments by course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
exports.getAssignmentById = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!assignmentId) {
      return res.status(400).json({ message: 'Assignment ID is required' });
    }

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(400).json({ message: 'Invalid Assignment ID' });
    }

    // ✅ Populate course (only return name + _id to keep it lightweight)
    const assignment = await Assignment.findById(assignmentId)
      .populate("course", "name _id");

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json(assignment);
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createAssignment = async (req, res) => {
  const { courseId, title, description, dueDate } = req.body;

  if (!courseId || !title || !description || !dueDate) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    const newAssignment = new Assignment({ course: courseId, title, description, dueDate });
    await newAssignment.save();
    res.status(201).json({ message: 'Assignment created', assignment: newAssignment });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateAssignment = async (req, res) => {
  const { assignmentId } = req.params;
  const updates = req.body;

  try {
    const updatedAssignment = await Assignment.findByIdAndUpdate(
      assignmentId,
      updates,
      { new: true }
    );

    if (!updatedAssignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({ message: 'Assignment updated successfully', assignment: updatedAssignment });
  } catch (error) {
    console.error('Error updating assignment:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
exports.submitAssignment = async (req, res) => {
  try {
    const { assignmentId, content, fileUrl } = req.body;
    const studentId = req.user._id;

    if (!assignmentId) {
      return res.status(400).json({ message: 'Assignment ID is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(400).json({ message: 'Invalid Assignment ID' });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Initialize submissions array if missing
    if (!assignment.submissions) assignment.submissions = [];

    // Check if student already submitted
    const alreadySubmitted = assignment.submissions.find(sub => 
      sub.student && sub.student.toString() === studentId.toString()
    );

    if (alreadySubmitted) {
      return res.status(200).json({ message: 'You have already submitted this assignment' });
    }

    // Add new submission
    assignment.submissions.push({
      student: studentId,
      content: content || '',   // Optional text content
      fileUrl: fileUrl || '',   // Optional file URL
      submittedAt: new Date(),
    });

    await assignment.save();

    res.status(201).json({ message: 'Assignment submitted successfully' });
  } catch (err) {
    console.error('Error submitting assignment:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getStudentSubmission = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const studentId = req.user._id;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const submission = assignment.submissions.find(
      sub => sub.student && sub.student.toString() === studentId.toString()
    );

    if (!submission) return res.status(404).json({ message: 'Not submitted yet' });

    res.json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.gradeSubmission = async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;
    const { grade, feedback } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // Find student's submission safely
    const submission = assignment.submissions.find(
      s => s.student && s.student.toString() === studentId
    );
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    // Update submission
    submission.grade = grade;
    submission.feedback = feedback;
    submission.gradedAt = new Date();
    await assignment.save();

    // Update Progress
    let progress = await Progress.findOne({ student: studentId, course: assignment.course });
    if (!progress) {
      progress = new Progress({
        student: studentId,
        course: assignment.course,
        completedAssignments: 1,
        totalAssignments: 1,
        grades: [{ assignment: assignment._id, grade }]
      });
    } else {
      if (!progress.grades) progress.grades = [];

      const existingGrade = progress.grades.find(
        g => g.assignment.toString() === assignmentId
      );
      if (existingGrade) {
        existingGrade.grade = grade;
      } else {
        progress.grades.push({ assignment: assignment._id, grade });
        progress.completedAssignments += 1;
        progress.totalAssignments = assignment.submissions.filter(s => s.student).length;
      }
    }

    await progress.save();
    res.json({ message: "Grade submitted successfully!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// Get assignments by class ID
exports.getAssignmentsByClass = async (req, res) => {
  try {
    const classId = req.params.classId;

    // Validate ObjectId
    if (!classId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid class ID" });
    }

    // Find the class and its courses
    const classObj = await Class.findById(classId).populate("courses");
    if (!classObj) return res.status(404).json({ message: "Class not found" });

    const courseIds = classObj.courses.map((course) => course._id);

    // Fetch assignments with student submissions
    const assignments = await Assignment.find({ course: { $in: courseIds } })
      .populate({
        path: "submissions",
        populate: { path: "studentId", select: "name email " }, // get student details
      });

    res.json(assignments || []);
  } catch (error) {
    console.error("Error fetching assignments by class:", error);
    res.status(500).json({ message: "Server error" });
  }
};
// ==================== Class Management ====================
exports.getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find();
    res.json({ classes }); // return as an object with key "classes"
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
exports.assignTeacherToClassOrCourse = async (req, res) => {
  const { classId, courseId, teacherId } = req.body;

  try {
    const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    if (classId && !courseId) {
      const updatedClass = await Class.findByIdAndUpdate(
        classId,
        { teacher: teacherId },
        { new: true }
      );
      return res.json({ message: 'Teacher assigned to class', class: updatedClass });
    }

    if (courseId && classId) {
      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ message: 'Course not found' });

      if (!course.assignedTeachers) course.assignedTeachers = [];
      if (!course.assignedTeachers.includes(teacherId)) {
        course.assignedTeachers.push(teacherId);
        await course.save();
      }

      return res.json({ message: 'Teacher assigned to course', course });
    }

    return res.status(400).json({ message: 'Invalid input. Provide classId or courseId.' });
  } catch (error) {
    console.error('Error assigning teacher:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


// controllers/lmsController.js
exports.createClass = async (req, res) => {
  try {
    const { name, section, students = [], courses = [], teacherId } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({ message: 'Class name is required.' });
    }

    // Build class data dynamically
    const classData = {
      name,
      section,
      students,
      courses,
    };

    // Only add teacher if provided (teacher or admin can create)
    if (teacherId) {
      classData.teacher = teacherId;
    }

    // Create and save the class
    const newClass = new Class(classData);
    await newClass.save();

    return res.status(201).json({
      message: 'Class created successfully',
      class: newClass,
    });
  } catch (error) {
    console.error('Error creating class:', error.message);
    return res.status(500).json({ message: 'Server error while creating class' });
  }
};

exports.updateClass = async (req, res) => {
  try {
    const updated = await Class.findByIdAndUpdate(req.params.classId, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Class not found' });
    res.json({ message: 'Class updated', class: updated });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    const deleted = await Class.findByIdAndDelete(req.params.classId);
    if (!deleted) return res.status(404).json({ message: 'Class not found' });
    res.json({ message: 'Class deleted' });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
// Controller: getClassById
exports.getClassById = async (req, res) => {
  try {
    const cls = await Class.findById(req.params.classId).populate('students');
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    // Fetch courses linked by classId
    const courses = await Course.find({ classId: cls._id });
    res.json({ class: cls, courses });
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


// ==================== Timetable ====================
exports.createTimetable = async (req, res) => {
  try {
    const { classId, timetable } = req.body;

    if (!classId || !timetable || !Array.isArray(timetable)) {
      return res.status(400).json({ message: "Invalid data format" });
    }

    const createdBy = req.user._id; // from auth middleware

    const timetableDocs = timetable.map(dayObj => ({
      classId,
      day: dayObj.day,
      periods: dayObj.periods,
      createdBy
    }));

    await Timetable.insertMany(timetableDocs);

    res.status(201).json({ message: "Timetable created successfully" });
  } catch (err) {
    console.error("Error creating timetable:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Get All Timetables (Admin View)
 */
exports.getAllTimetables = async (req, res) => {
  try {
    const timetables = await Timetable.find()
      .populate('class')
      .populate('slots.course')
      .populate('slots.teacher');

    const formatted = {};

    timetables.forEach((entry) => {
      const className = entry.class.name;
      if (!formatted[className]) formatted[className] = {};
      formatted[className][entry.day] = entry.slots.map((slot) => ({
        startTime: slot.startTime,
        endTime: slot.endTime,
        subject: slot.course?.name || 'N/A',
        teacher: slot.teacher?.name || 'N/A',
        classId: entry.class._id, // Useful for deletion
      }));
    });

    res.json({ schedule: formatted });
  } catch (err) {
    console.error('❌ Error fetching all timetables:', err);
    res.status(500).json({ message: 'Server error while fetching timetables' });
  }
};

/**
 * Get Timetable By Class (Class View)
 */
// GET /api/timetable/class/:classId
exports.getTimetableByClass = async (req, res) => {
  try {
    const timetable = await Timetable.find({ classId: req.params.classId })
      .populate("teacherId", "name email")
      .populate("classId", "name");
    
    res.json(timetable);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/timetable/teacher/:teacherId
exports.getTimetableForTeacher = async (req, res) => {
  try {
    const timetable = await Timetable.find({ "periods.teacherId": req.params.teacherId })
      .populate("classId", "name");
    res.json(timetable);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Delete Timetable Entry
 */
exports.deleteTimetableEntry = async (req, res) => {
  try {
    const { classId, day } = req.params;

    const deleted = await Timetable.findOneAndDelete({ class: classId, day });

    if (!deleted) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    res.json({ message: 'Timetable entry deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting timetable:', error);
    res.status(500).json({ message: 'Server error while deleting timetable' });
  }
};

exports.getTodaysClasses = async (req, res) => {
  try {
    const { classId } = req.params;

    const today = new Date().toLocaleString('en-US', { weekday: 'long' }); // e.g., 'Monday'

    const timetable = await Timetable.findOne({ class: classId, day: today })
      .populate('slots.course')
      .populate('slots.teacher');

    if (!timetable) {
      return res.status(200).json({ count: 0, slots: [] });
    }

    res.status(200).json({
      count: timetable.slots.length,
      slots: timetable.slots.map((slot) => ({
        subject: slot.course?.name || 'N/A',
        teacher: slot.teacher?.name || 'N/A',
        startTime: slot.startTime,
        endTime: slot.endTime,
      })),
    });
  } catch (error) {
    console.error('❌ Error fetching today\'s timetable:', error);
    res.status(500).json({ message: 'Server error while fetching today\'s classes' });
  }
};

// ==================== Progress ====================

exports.getStudentProgressById = async (req, res) => {
  try {
    const studentId = req.params.studentId;

    const progressData = await Progress.find({ student: studentId })
      .populate('course', 'title')
      .populate('grades.assignment', 'title submittedAt');

    if (!progressData || progressData.length === 0) {
      return res.status(404).json({ message: 'No progress found for student.' });
    }

    const formattedProgress = progressData.map((entry) => ({
      courseTitle: entry.course.title,
      completedAssignments: entry.completedAssignments,
      totalAssignments: entry.totalAssignments,
      grades: entry.grades.map((g) => ({
        assignmentTitle: g.assignment?.title || 'Untitled',
        grade: g.grade,
        submittedAt: g.assignment?.submittedAt || null,
      })),
    }));

    res.status(200).json(formattedProgress);
  } catch (error) {
    console.error('❌ Error fetching student progress:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProgress = async (req, res) => {
  const { studentId, updates } = req.body;

  try {
    const updated = await Progress.findOneAndUpdate({ user: studentId }, updates, { new: true });
    if (!updated) return res.status(404).json({ message: 'Progress not found' });
    res.json({ message: 'Progress updated', progress: updated });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ==================== Dashboard Stats ====================

exports.getAdminDashboardStats = async (req, res) => {
  try {
    // Fetch counts in parallel
    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      totalAnnouncements,
      totalParents,
      recentLogins,
      recentAssignments,
      studentsPerClassAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      Course.countDocuments(),
      Announcement.countDocuments(),
      User.countDocuments({ role: 'parent' }),
      User.find().sort({ lastLogin: -1 }).limit(5),
      Assignment.find().sort({ createdAt: -1 }).limit(5),
      // Aggregate students per class
      User.aggregate([
        { $match: { role: 'student', classId: { $exists: true } } },
        { $group: { _id: "$classId", count: { $sum: 1 } } }
      ])
    ]);

    // Map classId to class name
    const studentsPerClass = {};
    for (let item of studentsPerClassAgg) {
      const course = await Course.findById(item._id);
      if (course) {
        studentsPerClass[course.name] = item.count;
      }
    }

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalCourses,
        totalParents,
        totalAnnouncements,
        studentsPerClass, // added
      },
      recentActivity: {
        recentLogins,
        recentAssignments,
      }
    });

  } catch (error) {r
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
// ============== Attendance Management ===================
exports.markAttendance = async (req, res) => {
  const { classId, present } = req.body;

  if (!classId || !Array.isArray(present)) {
    console.log("❌ Invalid request body:", req.body);  
    return res.status(400).json({ message: 'Invalid data. classId and present are required.' });
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAttendance = await Attendance.findOne({ classId, date: today });
    if (existingAttendance) {
      return res.status(400).json({ message: 'Attendance already marked for today.' });
    }

    const students = await User.find({ class: classId, role: 'student' }).select('_id');
    const studentIds = students.map((s) => s._id.toString());

    const presentIds = present.map((id) => id.toString());
    const absent = studentIds.filter((id) => !presentIds.includes(id));

    const attendance = new Attendance({
      classId,
      present: presentIds,
      date: today,
    });

    await attendance.save();

    res.status(201).json({
      message: 'Attendance marked successfully.',
      attendance,
      absent,
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


// 2️⃣ Get Attendance by Class & Date
exports.getAttendanceByClassAndDate = async (req, res) => {
  const { classId, date } = req.query;

  try {
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      classId,
      date: selectedDate,
    }).populate('present', 'name email');

    if (!attendance) {
      return res.status(404).json({ message: 'No attendance found for this date.' });
    }

    res.status(200).json(attendance);
  } catch (error) {
    console.error('Error getting attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// 3️⃣ Get Total Present Count for a class/date
exports.getTotalPresentCount = async (req, res) => {
  const { classId, date } = req.query;

  try {
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({ classId, date: selectedDate });

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance not found for this date.' });
    }

    res.status(200).json({ count: attendance.present.length });
  } catch (error) {
    console.error('Error fetching present count:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// 4️⃣ Get Attendance History for Class
exports.getAttendanceHistory = async (req, res) => {
  const { classId } = req.params;

  try {
    const history = await Attendance.find({ class: classId })  
      .sort({ date: -1 })
      .populate('present', 'name email');

    res.status(200).json(history);
  } catch (error) {
    console.error('❌ Error fetching history:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// 5️⃣ Optional: Update Attendance
exports.updateAttendance = async (req, res) => {
  const { attendanceId } = req.params;
  const { present } = req.body;

  try {
    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance not found' });
    }

    attendance.present = present;
    await attendance.save();

    res.status(200).json({ message: 'Attendance updated successfully', attendance });
  } catch (error) {
    console.error('Error updating attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// 6️⃣ Optional: Delete Attendance
exports.deleteAttendance = async (req, res) => {
  const { attendanceId } = req.params;

  try {
    await Attendance.findByIdAndDelete(attendanceId);
    res.status(200).json({ message: 'Attendance deleted successfully' });
  } catch (error) {
    console.error('Error deleting attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
// GET /api/attendance/student/:studentId
exports.getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await Attendance.find().sort({ date: -1 });

    const studentAttendance = records.map((entry) => ({
      date: entry.date,
      status: entry.present.includes(studentId) ? 'Present' : 'Absent',
    }));

    res.json(studentAttendance);
  } catch (error) {
    console.error('Error getting student attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getStudentAttendancebyStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({ message: 'Student ID missing' });
    }

    const records = await Attendance.find({}, { date: 1, present: 1 }).sort({ date: -1 });

    const studentAttendance = records.map((entry) => ({
      date: entry.date,
      status: entry.present.includes(studentId) ? 'Present' : 'Absent',
    }));

    res.json(studentAttendance);
  } catch (error) {
    console.error('Error getting student attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const mongoose = require('mongoose');

exports.getFeeStatus = async (req, res) => {
  try {
    const studentId = req.params.studentId;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const objectId = new mongoose.Types.ObjectId(studentId);
    console.log('📥 Fetching fee status for student:', objectId);

    const feeRecords = await FeeStatus.find({ student: objectId })
      .sort({ month: -1 })
      .populate('student', 'name');

    console.log("✅ Records found:", feeRecords.length);

    if (!feeRecords || feeRecords.length === 0) {
      return res.status(404).json({ message: 'No fee records found for student.' });
    }

    const formatted = feeRecords.map((fee) => ({
      month: fee.month,
      status: fee.status,
      studentName: fee.student?.name || undefined,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error('❌ Error fetching fee status:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTimetableByStudentId = async (req, res) => {
  try {
    const studentId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }
    console.log('📥 Fetching student with ID:', studentId);
    const user = await User.findById(studentId);

    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }
    if (!user.classId) {
      return res.status(400).json({ message: 'No class assigned to this student' });
    }
    const timetable = await Timetable.find({ classId: user.classId });
    return res.status(200).json(timetable);
  } catch (error) {
    console.error('❌ Error in getTimetableByStudentId:', error);
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};


// ✅ Controller to get students by class
exports.getStudentsByClass = async (req, res) => {
  const { classId } = req.params;
  try {
    const students = await User.find({ classId, role: 'student' }).select('_id name email');
    res.status(200).json(students);
  } catch (error) {
    console.error('❌ Failed to fetch students by class:', error);
    res.status(500).json({ message: 'Failed to fetch students' });
  }
};
const path = require("path");
const fs = require("fs");

const materialDir = path.join(process.cwd(), "uploads/materials");

// Ensure folder exists
if (!fs.existsSync(materialDir)) {
  fs.mkdirSync(materialDir, { recursive: true });
}

// Helper: delete file safely
const deleteFileIfExists = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

exports.uploadMaterial = async (req, res) => {
  try {
    const { title, courseId } = req.body;

    if (!title || !courseId || !req.file) {
      return res.status(400).json({ message: "Title, courseId, and file are required." });
    }

    // Find the course
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    // Add new material to syllabus
    course.syllabus.push({
      topic: title,
      description: req.file.filename, // just save the file name
    });

    await course.save();

    return res.status(201).json({
      message: "Material uploaded successfully",
      syllabus: course.syllabus,
      fileUrl: `/uploads/materials/${req.file.filename}` // optional for frontend
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// 📌 Get course by ID with syllabus file links
exports.getCourseByIdwithImage = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    // Convert syllabus file paths to full URLs
    const syllabusWithLinks = course.syllabus.map((item) => ({
      topic: item.topic,
      description: `${req.protocol}://${req.get("host")}${item.description}`,
    }));

    res.json({
      id: course._id,
      name: course.name,
      syllabus: syllabusWithLinks,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Optional: delete a syllabus file
exports.deleteMaterialFromCourse = async (req, res) => {
  try {
    const { courseId, materialIndex } = req.params;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const material = course.syllabus[materialIndex];
    if (!material) return res.status(404).json({ message: "Material not found" });

    // Delete file
    const filePath = path.join(process.cwd(), material.description.replace(/^\/+/, ""));
    deleteFileIfExists(filePath);

    // Remove from syllabus
    course.syllabus.splice(materialIndex, 1);
    await course.save();

    res.json({ message: "Material deleted successfully", syllabus: course.syllabus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
