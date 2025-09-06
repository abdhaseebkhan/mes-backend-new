const express = require('express');
const router = express.Router();
const lmsController = require('../controllers/LmsController');
const { authMiddleware, authorizeRoles } = require("../middlewares/authMiddleware");
const upload = require('../middlewares/upload');


// ================== Student Routes ==================
router.get('/courses', authMiddleware, lmsController.getAllCourses);
router.get('/courses/:courseId', authMiddleware, authorizeRoles('student','teacher'), lmsController.getCourseById);
router.get('/student-courses', authMiddleware, authorizeRoles('student'), lmsController.getStudentCourses);
router.get('/assignments', authMiddleware, lmsController.getAllAssignments);
router.get('/assignments/:assignmentId', authMiddleware, authorizeRoles('student', 'admin', 'teacher'), lmsController.getAssignmentById);
router.post('/assignments/submit', authMiddleware, authorizeRoles('student'), lmsController.submitAssignment);
router.get('/assignments/:assignmentId/submission',authMiddleware,authorizeRoles('student'),lmsController.getStudentSubmission);

router.get('/progress/:studentId', authMiddleware, authorizeRoles('student', 'parent'), lmsController.getStudentProgressById);
router.get('/fee-status/:studentId', authMiddleware, authorizeRoles('student', 'parent'), lmsController.getFeeStatus);
router.get('/timetable/student/:id', authMiddleware, authorizeRoles('student', 'parent'), lmsController.getTimetableByStudentId);
router.get('/attendance/student/:studentId', authMiddleware, authorizeRoles('student', 'parent'), lmsController.getStudentAttendancebyStudent);

// ================== Teacher Routes ==================
router.get('/my-courses', authMiddleware, authorizeRoles('teacher'), lmsController.getEnrolledCourses);
router.get('/classes', authMiddleware, lmsController.getAllClasses);
router.post('/classes', authMiddleware, authorizeRoles('admin', 'teacher'), lmsController.createClass);
router.put('/classes/:classId', authMiddleware, authorizeRoles('teacher', 'admin'), lmsController.updateClass);
router.delete('/classes/:classId', authMiddleware, authorizeRoles('teacher'), lmsController.deleteClass);
router.post('/assign-teacher', authMiddleware, authorizeRoles("teacher", "admin"), lmsController.assignTeacherToClassOrCourse);
router.post('/assignments', authMiddleware, authorizeRoles('teacher', 'admin'), lmsController.createAssignment);
router.put('/assignments/:assignmentId', authMiddleware, authorizeRoles('teacher', 'admin'), lmsController.updateAssignment);
router.put('/assignments/:assignmentId/grade/:studentId', authMiddleware, authorizeRoles('teacher'), lmsController.gradeSubmission);
router.put('/progress', authMiddleware, authorizeRoles('teacher'), lmsController.updateProgress);
router.get('/students/class/:classId', authMiddleware, authorizeRoles('teacher', 'admin'), lmsController.getStudentsByClass);
router.get('/timetable/teacher/:teacherId', authMiddleware, authorizeRoles('teacher'), lmsController.getTimetableForTeacher);
router.post('/attendance', authMiddleware, authorizeRoles('teacher'), lmsController.markAttendance);
router.get('/attendance', authMiddleware, authorizeRoles('teacher', 'admin'), lmsController.getAttendanceByClassAndDate);
router.get('/attendance/history/:classId', authMiddleware, authorizeRoles('teacher', 'admin'), lmsController.getAttendanceHistory);

// ================== Admin Routes ==================
router.get('/dashboard', authMiddleware, lmsController.getAdminDashboardStats);
router.post('/courses', authMiddleware, authorizeRoles('admin', 'teacher'), lmsController.createCourse);
router.put('/courses/:courseId', authMiddleware, authorizeRoles('admin', 'teacher'), lmsController.updateCourse);
router.delete('/courses/:courseId', authMiddleware, authorizeRoles('admin', 'teacher'), lmsController.deleteCourse);
router.get('/assignments/class/:classId', authMiddleware, lmsController.getAssignmentsByClass);
router.get('/class/:classId', authMiddleware, authorizeRoles('admin','teacher'), lmsController.getClassById);
router.post("/timetable", authMiddleware, authorizeRoles('admin'), lmsController.createTimetable);
router.get('/timetable', authMiddleware, authorizeRoles('admin','teacher','student','parent'), lmsController.getAllTimetables);
router.delete('/timetable/:classId/:day', authMiddleware, authorizeRoles('admin'), lmsController.deleteTimetableEntry);

// ================== Timetable Routes ==================
// STUDENT / PARENT — View timetable for a class
router.get("/timetable/class/:classId", authMiddleware, lmsController.getTimetableByClass);
// TEACHER — View timetable for assigned classes
router.get("/timetable/teacher/:teacherId", authMiddleware, authorizeRoles('teacher'), lmsController.getTimetableForTeacher);
// TODAY’S CLASSES
router.get('/today/:classId', authMiddleware, lmsController.getTodaysClasses);

// ================== Attendance Routes ==================
router.get('/attendance/count/:studentId', authMiddleware, authorizeRoles('teacher', 'admin', 'parent'), lmsController.getTotalPresentCount);
router.get('/student/:studentId', authMiddleware, authorizeRoles('admin', 'teacher'), lmsController.getStudentAttendance);
router.get('/attendance/student/:studentId', authMiddleware, authorizeRoles('student', 'parent'), lmsController.getStudentAttendancebyStudent);

// ================== Misc / Course Related ==================
router.get('/courses/class/:classId', authMiddleware, lmsController.getCoursesByClassId);
router.get("/assignments/course/:courseId", authMiddleware, lmsController.getAssignmentsByCourse);
// New material routes using MaterialController
router.post('/upload-material',authMiddleware,authorizeRoles('teacher'),upload.single('file'),lmsController.uploadMaterial);
router.get("/courses/:id/materials", authMiddleware, lmsController.getCourseByIdwithImage); // get course with linked materials
router.delete("/courses/:courseId/material/:materialIndex", authMiddleware, authorizeRoles("teacher", "admin"), lmsController.deleteMaterialFromCourse);
module.exports = router;
