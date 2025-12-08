const asyncHandler = require("express-async-handler");
const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");

// 1. Send Message
const sendMessage = asyncHandler(async (req, res) => {
  const { content, chatId, type, fileUrl } = req.body;

  if (!chatId) {
    console.log("Invalid data passed into request");
    return res.sendStatus(400);
  }

  var newMessage = {
    sender: req.user._id,
    content: content,
    chat: chatId,
    type: type || "text",
    fileUrl: fileUrl || ""
  };

  try {
    var message = await Message.create(newMessage);
    message = await message.populate("sender", "name profilePicture");
    message = await message.populate("chat");
    message = await User.populate(message, {
      path: "chat.users",
      select: "name profilePicture email",
    });

    await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });
    res.json(message);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// 2. Fetch All Messages
const allMessages = asyncHandler(async (req, res) => {
  try {
    const messages = await Message.find({ chat: req.params.chatId })
      .populate("sender", "name profilePicture email")
      .populate("chat");
    res.json(messages);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// 3. Delete Message
const deleteMessage = asyncHandler(async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);
    if (!message) {
      res.status(404);
      throw new Error("Message not found");
    }
    // Check ownership
    if (message.sender.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error("Not authorized");
    }
    await Message.findByIdAndDelete(req.params.messageId);
    res.json({ message: "Message Removed", messageId: req.params.messageId });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// 4. Toggle Reaction (Temporary/Real-time)
const toggleReaction = asyncHandler(async (req, res) => {
  const { messageId, emoji } = req.body;
  // Agar database mein save karna ho to Message model update karein
  // Filhal hum success return kar rahe hain taake socket chal sake
  res.json({ messageId, emoji, userId: req.user._id });
});

module.exports = { sendMessage, allMessages, deleteMessage, toggleReaction };