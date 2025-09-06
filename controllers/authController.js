const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const Class = require("../models/Class");

// controllers/authController.js
exports.register = async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    classId,
    profileImage,
    phone,
    children,
  } = req.body;

  if (!name || !email || !password || !role || !phone) {
    return res
      .status(400)
      .json({ message: "Please provide all required fields." });
  }

  try {
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email or phone." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUserData = {
      name,
      email,
      password: hashedPassword,
      role,
      profileImage: req.file ? req.file.path : null, // save local path
      phone,
    };

    // ✅ Student
    if (role === "student") {
      if (!classId) {
        return res.status(400).json({ message: "Class ID is required." });
      }

      const foundClass = await Class.findById(classId);
      if (!foundClass) {
        return res.status(400).json({ message: "Class not found." });
      }

      newUserData.classId = classId;
    }

    // ✅ Teacher
    if (role === "teacher") {
      if (!classId) {
        return res.status(400).json({ message: "Class ID is required." });
      }

      const foundClass = await Class.findById(classId);
      if (!foundClass) {
        return res.status(400).json({ message: "Class not found." });
      }

      newUserData.classId = classId;
    }

    // ✅ Parent
    if (role === "parent") {
      if (!Array.isArray(children) || children.length === 0) {
        return res
          .status(400)
          .json({ message: "At least one child is required." });
      }

      const childrenList = [];
      for (const child of children) {
        const { childId, childName } = child;

        const childExists = await User.findById(childId);
        if (!childExists || childExists.role !== "student") {
          return res
            .status(400)
            .json({ message: `Invalid student with ID: ${childId}` });
        }

        // ✅ Check if already linked
        const parentExists = await User.findOne({
          role: "parent",
          "children.childId": childId,
        });

        if (parentExists) {
          return res
            .status(400)
            .json({ message: `Student ${childExists.name} already linked.` });
        }

        childrenList.push({ childId, childName });
      }
      newUserData.children = childrenList;
    }

    const newUser = new User(newUserData);
    await newUser.save();

    // Add student/teacher to class
    if (role === "student") {
      await Class.findByIdAndUpdate(classId, {
        $push: { students: newUser._id },
      });
    }
    if (role === "teacher") {
      await Class.findByIdAndUpdate(classId, {
        $push: { teachers: newUser._id },
      });
    }

    return res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("❌ Error registering user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


exports.getUnlinkedStudents = async (req, res) => {
  try {
    // Find all parents and extract linked child IDs
    const parents = await User.find({ role: "parent" }, "children.childId");
    const linkedChildIds = parents.flatMap(p =>
      p.children.map(c => c.childId.toString())
    );

    // Find students not linked to any parent
    const students = await User.find({
      role: "student",
      _id: { $nin: linkedChildIds }
    }).populate({
      path: "classId",       // populate class info
      select: "name",        // only include class name
    }).select("name email classId"); // include student name, email, class

    return res.status(200).json(students);
  } catch (error) {
    console.error("❌ Error fetching unlinked students:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


// Get Linked Students by Parent ID
exports.getLinkedStudents = async (req, res) => {
  try {
    const { parentId } = req.params;

    // Find parent and populate children
    const parent = await User.findById(parentId)
      .populate({
        path: "children.childId",
        select: "name email classId", // fields to return
        populate: {
          path: "classId",
          select: "name", // get class name
        },
      });

    if (!parent) {
      return res.status(404).json({ message: "Parent not found" });
    }

    // Extract children (linked students)
    const linkedStudents = parent.children.map(c => c.childId);

    return res.status(200).json(linkedStudents);
  } catch (error) {
    console.error("❌ Error fetching linked students:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Login a user
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please provide email and password." });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = {
      userId: user._id,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    return res.json({
      token,
      user: {
        _id: user._id, // consistent
        name: user.name,
        email: user.email,
        role: user.role, 
        classId: user.classId || null,  // <- send classId if exists

      },

    });
  } catch (error) {
    console.error("Error logging in user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Password reset request
exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = resetToken;
    user.resetTokenExpiration = Date.now() + 3600000; // 1 hour expiry
    await user.save();

    // Setup email transport
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const resetLink = `http://yourapp.com/reset-password/${resetToken}`;
    await transporter.sendMail({
      to: email,
      subject: "Password Reset",
      html: `<p>You requested a password reset. Click <a href="${resetLink}">here</a> to reset your password.</p>`,
    });

    return res.json({ message: "Password reset link sent to your email." });
  } catch (error) {
    console.error("Error requesting password reset:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Password reset submission
exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiration: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetToken = undefined;
    user.resetTokenExpiration = undefined;
    await user.save();

    return res.json({ message: "Password has been reset successfully." });
  } catch (error) {
    console.error("Error resetting password:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate({
        path: "children.childId",
        select: "name classId",
      });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Map populated children into a clean array
    const children = user.children.map((child) => ({
      childId: child.childId._id,
      childName: child.childId.name,
      classId: child.childId.classId,
    }));

    return res.json({
      ...user.toObject(),
      children,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Update logged-in user's profile
exports.updateUserProfile = async (req, res) => {
  const { name, email } = req.body;

  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = name || user.name;
    user.email = email || user.email;

    await user.save();
    return res.json({ message: "Profile updated successfully", user });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Delete user by ID or authenticated user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Logout a user
exports.logout = async (req, res) => {
  try {
    // Simply clear the token from the client-side
    res.clearCookie("token");
    return res.json({ message: "Logged out successfully." });
  } catch (error) {
    console.error("Error logging out user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;

    let filter = {};
    if (role) {
      filter.role = role; // e.g., student, teacher, admin
    }

    const users = await User.find(filter);
    return res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.roleSelection = async (req, res) => {
  const { role } = req.body;
  if (!role) {
    return res.status(400).json({ message: "Role is required" });
  }
  // Here you can log the role or do something
  console.log(`Role selected by user: ${role}`);
  return res.json({ message: `Role ${role} received` });
};

// Update user by ID (Admin only)
// Update user by ID (Admin only)
exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, role, password, classId, phone } = req.body;

  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update fields if provided
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (phone) user.phone = phone;

    // Preserve classId if not provided, otherwise update it
    if (classId) {
      user.classId = classId;
    } else if (!user.classId) {
      return res.status(400).json({ message: "classId is required for students" });
    }

    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    return res.json({ message: "User updated successfully", user });

  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Update Parent by ID
exports.updateParent = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, password, children } = req.body;

  try {
    const parent = await User.findById(id);
    if (!parent || parent.role !== "parent") {
      return res.status(404).json({ message: "Parent not found" });
    }

    // Update basic fields
    if (name) parent.name = name;
    if (email) parent.email = email;
    if (phone) parent.phone = phone;

    // Update password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      parent.password = await bcrypt.hash(password, salt);
    }

    // Update children if provided
    if (Array.isArray(children)) {
      const updatedChildren = [];

      for (const child of children) {
        const student = await User.findById(child.childId);

        if (!student || student.role !== "student") {
          return res
            .status(400)
            .json({ message: `Invalid student ID: ${child.childId}` });
        }

        if (!child.classId && !student.classId) {
          return res
            .status(400)
            .json({ message: `Class is required for student ${student.name}` });
        }

        updatedChildren.push({
          childId: student._id,
          classId: child.classId || student.classId,
        });
      }

      parent.children = updatedChildren;
    }

    await parent.save();
    return res.json({ message: "Parent updated successfully", parent });
  } catch (error) {
    console.error("❌ Error updating parent:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


// Get all instructors (for dropdown)
exports.getAllInstructors = async (req, res) => {
  try {
    const instructors = await User.find({ role: "teacher" }).select(
      "_id name email"
    );
    res.json(instructors);
  } catch (error) {
    console.error("Error fetching instructors:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select(
      "_id name email"
    );
    res.json(students);
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getUsersByRole = async (req, res) => {
  const { role } = req.query;

  if (!role) {
    return res
      .status(400)
      .json({ message: "Role query parameter is required." });
  }

  try {
    const users = await User.find({ role })
      .select("name _id email classId")
      .populate("classId", "name");

    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users by role:", error);
    res.status(500).json({ message: "Server error" });
  }
};
// GET /api/parent/children
exports.getChildrenOfParent = async (req, res) => {
  try {
    const parent = await User.findById(req.user.userId).populate(
      "children.childId",
      "name classId"
    );
    if (!parent || !parent.children || parent.children.length === 0) {
      return res
        .status(404)
        .json({ message: "No children found for this parent" });
    }

    const formattedChildren = parent.children.map((child) => ({
      _id: child.childId._id,
      name: child.childId.name,
      classId: child.childId.classId,
    }));

    return res.json(formattedChildren);
  } catch (error) {
    console.error("Error fetching children:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all students linked with a specific parent
exports.getParentStudents = async (req, res) => {
  try {
    const { parentId } = req.params;

    // Find parent and populate children → childId = student
    const parent = await User.findById(parentId)
      .populate({
        path: "children.childId",
        select: "name email classId", // pick student details
        populate: {
          path: "classId",
          select: "name", // also get class name
        },
      });

    if (!parent) {
      return res.status(404).json({ message: "Parent not found" });
    }

    // Extract linked students
    const students = parent.children.map(c => c.childId);

    return res.status(200).json(students);
  } catch (error) {
    console.error("❌ Error fetching parent students:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
exports.getTeacherClass = async (req, res) => {
  try {
    const teacherId = req.user._id; // authMiddleware sets req.user

    const teacher = await User.findById(teacherId).populate({
      path: "classId",
      select: "name _id", // return class name and id
    });

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    if (!teacher.classId) {
      return res.status(404).json({ message: "Class not assigned to teacher." });
    }

    return res.json({
      classId: teacher.classId._id,
      className: teacher.classId.name,
    });
  } catch (error) {
    console.error("Error fetching teacher class:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getStudentsByClass = async (req, res) => {
  try {
    const { classId } = req.params;

    // Find the class
    const classData = await Class.findById(classId).populate({
      path: 'students',
      select: 'name email profileImage', // Select fields to return
    });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Return students array
    res.status(200).json({ students: classData.students });
  } catch (error) {
    console.error('Error fetching students by class:', error);
    res.status(500).json({ message: 'Server error' });
  }
};