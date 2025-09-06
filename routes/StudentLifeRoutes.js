const express = require("express");
const multer = require("multer");
const {
  uploadBanners,
  getAllBanners,
  deleteBanner,
} = require("../controllers/StudentLifeController");
const { authMiddleware, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/upload-banner",
  authMiddleware,
  authorizeRoles("admin"),
  upload.array("banners", 10), // up to 10 banners
  uploadBanners
);

// ✅ Get all banners (public or protected, your choice)
router.get("/banners", getAllBanners);

// ✅ Delete banner (admin only)
router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteBanner);

module.exports = router;
