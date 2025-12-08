const express = require("express");
const { sendMessage, allMessages, deleteMessage, toggleReaction } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/").post(protect, sendMessage);
router.route("/:chatId").get(protect, allMessages);
router.route("/:messageId").delete(protect, deleteMessage);
router.route("/reaction").put(protect, toggleReaction); // New Route

module.exports = router;