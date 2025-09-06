const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { authMiddleware, authorizeRoles } = require("../middlewares/authMiddleware");
const upload = require('../middlewares/upload');
// Public Routes (No authentication required)
router.post("/register", upload.single("profileImage"), authController.register);
router.post("/login", authController.login);
router.post("/request-password-reset", authController.requestPasswordReset);
router.post("/reset-password", authController.resetPassword);
router.post("/role-selection", authController.roleSelection);
router.get("/students/unlinked", authController.getUnlinkedStudents);
router.get("/parents/:parentId/students", authController.getLinkedStudents);
router.get('/class', authMiddleware, authorizeRoles('teacher'), authController.getTeacherClass);

// Protected Routes (Authentication required)
router.get("/profile", authMiddleware, authController.getUserProfile);
router.put("/profile", authMiddleware, authController.updateUserProfile);
router.post("/logout", authMiddleware, authController.logout);

// Admin Routes (Only for Admins)
router.get("/users", authMiddleware, authorizeRoles("admin"), authController.getAllUsers);
router.delete("/users/:id", authMiddleware, authorizeRoles("admin"), authController.deleteUser);
// In your routes file
router.put('/users/parent/:id', authMiddleware, authController.updateParent)
router.put('/users/:id', authMiddleware, authController.updateUser); 
router.get('/instructors', authMiddleware, authController.getAllInstructors);
router.get('/students', authMiddleware, authorizeRoles('admin','teacher'), authController.getAllStudents);
router.get("/users-by-role", authMiddleware, authorizeRoles("admin"), authController.getUsersByRole);
router.get("/parents/:parentId/students", authMiddleware, authController.getParentStudents);
router.get('/class/:classId/students', authMiddleware, authController.getStudentsByClass);


module.exports = router;
