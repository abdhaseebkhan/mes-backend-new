const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create folder if it doesn't exist
const materialsDir = path.join(process.cwd(), "uploads/materials");
if (!fs.existsSync(materialsDir)) fs.mkdirSync(materialsDir, { recursive: true });

// Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, materialsDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

// Accept only images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) cb(null, true);
  else cb(new Error("Only image files are allowed!"), false);
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
