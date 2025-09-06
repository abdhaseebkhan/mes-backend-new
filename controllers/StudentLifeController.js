const Banner = require("../models/Banner");
const path = require("path");
const fs = require("fs");

const bannerDir = path.join(process.cwd(), "uploads/banners");

// Ensure banner folder exists
if (!fs.existsSync(bannerDir)) {
  fs.mkdirSync(bannerDir, { recursive: true });
}

// Helper: delete file safely
const deleteFileIfExists = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// 📌 Upload banners (single or multiple)
exports.uploadBanners = async (req, res) => {
  try {
    const files =
      req.files && req.files.length > 0 ? req.files : req.file ? [req.file] : [];

    if (files.length === 0) {
      return res.status(400).json({ message: "No file(s) uploaded" });
    }

    const banners = [];

    for (const file of files) {
      const fileName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(bannerDir, fileName);

      fs.writeFileSync(filePath, file.buffer);

      banners.push({
        name: file.originalname,
        imageUrl: `/uploads/banners/${fileName}`,
      });
    }

    const savedBanners = await Banner.insertMany(banners);

    res.status(200).json({
      message: "Banners uploaded successfully",
      banners: savedBanners,
    });
  } catch (error) {
    console.error("Error uploading banners:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 📌 Get all banners
exports.getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find();

    res.json(
      banners.map((b) => ({
        id: b._id,
        name: b.name,
        imageUrl: `${req.protocol}://${req.get("host")}${b.imageUrl}`,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 📌 Delete banner
// Delete banner
exports.deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    // Correct file path
    const filePath = path.join(process.cwd(), banner.imageUrl.replace(/^\/+/, ""));
    deleteFileIfExists(filePath);

    await Banner.findByIdAndDelete(id);

    res.json({ message: "Banner deleted successfully" });
  } catch (error) {
    console.error("Error deleting banner:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// Update banner
exports.updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const file = req.file; // single file

    if (!file) {
      return res.status(400).json({ message: "No file uploaded for update" });
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    // Delete old file
    const oldFilePath = path.join(process.cwd(), banner.imageUrl.replace(/^\/+/, ""));
    deleteFileIfExists(oldFilePath);

    // Save new file
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(bannerDir, fileName);
    fs.writeFileSync(filePath, file.buffer);

    // Update DB
    banner.name = file.originalname;
    banner.imageUrl = `/uploads/banners/${fileName}`;
    await banner.save();

    res.json({ message: "Banner updated successfully", banner });
  } catch (error) {
    console.error("Error updating banner:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
