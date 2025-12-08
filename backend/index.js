const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/dbConnect");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const http = require("http");
const socketHandler = require("./socket");
const cors = require("cors");
const path = require("path"); // 1. Yeh line add karein

dotenv.config();
connectDB();
const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// 2. Yeh line add karein (Taake agar Cloudinary fail ho to local images dikh sakein)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// Routes
app.use("/api/user", userRoutes);
app.use("/api/auth", userRoutes); 
app.use("/api/chat", chatRoutes);
app.use("/api/message", messageRoutes);
app.use("/api", uploadRoutes);
// Error Handling
app.use(notFound);
app.use(errorHandler);

const server = http.createServer(app);
socketHandler(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on PORT ${PORT}`));