const express = require("express");
const router = express.Router();
const donorController = require("../controllers/donorController");
const upload = require("../middlewares/upload");

// Upload donors (single or multiple)
router.post("/upload", upload.array("images", 5), donorController.uploadDonors);

// Get all donors
router.get("/", donorController.getAllDonors);

// Update donor (single)
router.put(
  "/:id",
  upload.single("image"), // multer handles single image file
  donorController.updateDonor
);
// Delete donor by ID
router.delete("/:id", donorController.deleteDonor);

module.exports = router;
