const express = require("express");
const { registerUser, authUser, allUsers, updateProfile } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const router = express.Router();

// Multer Setup for File Upload (Profile Picture)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// 1. Register Route (Matches /api/auth/register)
// Upload middleware add kiya hai taake image handle ho sake
router.post("/register", upload.single("profilePicture"), async (req, res, next) => {
    // Agar file hai to req.body mein uska URL set karne ka logic controller mein hoga
    // Ya hum yahan middleware laga sakte hain, par abhi simple rakhte hain
    next();
}, registerUser);

// 2. Login Route (Matches /api/auth/login)
router.post("/login", authUser);

// 3. Search Users (Matches /api/user) - Search ke liye GET request
router.route("/").get(protect, allUsers);

// 4. Update Profile
router.route("/profile").put(protect, updateProfile);

module.exports = router;