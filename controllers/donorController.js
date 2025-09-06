const Donor = require("../models/Donor");
const path = require("path");
const fs = require("fs");

// Delete file helper
const deleteFileIfExists = (filePath) => {
  if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

// Upload donors
exports.uploadDonors = async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ message: "No file(s) uploaded" });
    }

    const donors = [];

    for (const file of files) {
      const { name, description, contact } = req.body; // Same for all if sent once
      donors.push({
        name: name || "Unnamed",
        description: description || "",
        contact: contact || "",
        imageUrl: `/uploads/donors/${file.filename}`,
      });
    }

    const savedDonors = await Donor.insertMany(donors);

    res.status(201).json({
      message: "Donors uploaded successfully",
      donors: savedDonors,
    });
  } catch (error) {
    console.error("Error uploading donors:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update existing donor
exports.updateDonor = async (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(400).json({ message: "Donor ID is required" });

  try {
    const donor = await Donor.findById(id);
    if (!donor) return res.status(404).json({ message: "Donor not found" });

    // Update fields from request body
    const { name, description, contact } = req.body;
    if (name) donor.name = name;
    if (description) donor.description = description;
    if (contact) donor.contact = contact;

    // Handle new image upload
    if (req.file) {
      // Delete old image
      if (donor.imageUrl) {
        const oldPath = path.join(__dirname, "..", donor.imageUrl);
        fs.unlink(oldPath, (err) => {
          if (err) console.error("Failed to delete old image:", err);
          else console.log("Old image deleted:", oldPath);
        });
      }

      // Save new image path
      donor.imageUrl = `uploads/${req.file.filename}`; // adjust path according to your multer setup
    }

    await donor.save();

    res.status(200).json({ message: "Donor updated successfully", donor });
  } catch (error) {
    console.error("Error updating donor:", error);
    res.status(500).json({ message: "Failed to update donor", error });
  }
};

// Get all donors
exports.getAllDonors = async (req, res) => {
  try {
    const donors = await Donor.find();
    res.json(
      donors.map((d) => ({
        _id: d._id,
        name: d.name,
        description: d.description,
        contact: d.contact,
        imageUrl: `${req.protocol}://${req.get("host")}${d.imageUrl}`,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete donor
exports.deleteDonor = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Donor ID is required" });
  }

  try {
    // Find donor by ID
    const donor = await Donor.findById(id);
    if (!donor) {
      return res.status(404).json({ message: "Donor not found" });
    }

    // Delete image file from server
    if (donor.imageUrl) {
      const filePath = path.join(__dirname, "..", donor.imageUrl);
      fs.unlink(filePath, (err) => {
        if (err) console.error("Failed to delete image:", err);
        else console.log("Image deleted:", filePath);
      });
    }

    // Delete donor document from database
    await donor.deleteOne();

    res.status(200).json({ message: "Donor deleted successfully" });
  } catch (error) {
    console.error("Error deleting donor:", error);
    res.status(500).json({ message: "Failed to delete donor", error });
  }
};
