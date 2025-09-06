const multer = require('multer');

// Store files in memory, not disk
const storage = multer.memoryStorage();

// Only allow images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Only images are allowed'), false);
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
