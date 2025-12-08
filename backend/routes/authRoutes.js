const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const multer = require('multer');

// Simple memory storage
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

// Register route - handle file upload
router.post("/register", upload.single("profilePicture"), (req, res, next) => {
  // Handle file upload errors gracefully
  if (req.fileValidationError) {
    console.log('File validation error:', req.fileValidationError);
    req.file = null;
  }
  next();
}, authController.register);

// Login route - no file upload
router.post("/login", authController.login);

module.exports = router;