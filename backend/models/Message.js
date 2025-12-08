const mongoose = require("mongoose");

const messageSchema = mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  content: { type: String, trim: true },
  chat: { type: mongoose.Schema.Types.ObjectId, ref: "Chat" },
  type: { type: String, default: "text" }, // text, image, audio
  fileUrl: { type: String }, // For audio/images
  reactions: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      emoji: { type: String }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Message", messageSchema);