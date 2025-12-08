const { Server } = require("socket.io");

const socketHandler = (server) => {
  const io = new Server(server, {
    pingTimeout: 60000,
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("✅ Socket Connected:", socket.id);

    socket.on("setup", (userData) => {
      if (userData && userData._id) {
        socket.join(userData._id);
        socket.emit("connected");
      }
    });

    socket.on("join chat", (room) => {
      socket.join(room);
      console.log("User Joined Room: " + room);
    });

    // 👇 YAHAN CHANGE KIYA HAI (Simple & Reliable Logic)
    socket.on("new message", (newMessageRecieved) => {
      var chat = newMessageRecieved.chat;

      if (!chat.users) return console.log("Chat users not defined");

      // Loop ki zaroorat nahi, seedha Room mein bhejo
      // Jis user ne bheja usko chor kar baaki sab ko mil jayega
      socket.in(chat._id).emit("message recieved", newMessageRecieved);
    });

    // Typing
    socket.on("typing", (room) => socket.in(room).emit("typing"));
    socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

    // Reaction (Ye bhi Room mein broadcast karein)
    socket.on("new reaction", (data) => {
      socket.in(data.chatId).emit("reaction recieved", data);
    });

    socket.off("setup", () => {
      socket.leave(userData._id);
    });
  });
};

module.exports = socketHandler;