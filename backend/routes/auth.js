const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const multer = require('multer');

// Simple memory storage (no Cloudinary for now)
const memoryStorage = multer.memoryStorage();
const upload = multer({ 
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Register route - handle file but store as Base64
router.post("/register", upload.single("profilePicture"), (req, res, next) => {
  // If there's a file upload error, continue without the file
  if (req.fileError) {
    console.log('File upload error, continuing without image');
    req.file = null;
  }
  next();
}, authController.register);

// Login route
router.post("/login", authController.login);

module.exports = router;