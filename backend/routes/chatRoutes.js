
const express = require("express");
const { accessChat, fetchChats, createGroupChat } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// 1. Chat create karna ya access karna (One-on-One)
// URL: POST /api/chat
router.route("/").post(protect, accessChat);

// 2. Sari chats lana (Left sidebar ke liye)
// URL: GET /api/chat
router.route("/").get(protect, fetchChats);

// 3. Group Chat banana
// URL: POST /api/chat/group
router.route("/group").post(protect, createGroupChat);

module.exports = router;