import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js"; // adjust if path differs

dotenv.config();

const app = express();
app.use(express.json());

const FRONTEND = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({
  origin: FRONTEND,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: FRONTEND,
    methods: ["GET", "POST"]
  }
});

const users = {};

io.on("connection", socket => {
  socket.on("join", username => {
    users[username] = socket.id;
    io.emit("online-users", Object.keys(users));
  });

  socket.on("private-message", ({ to, text }) => {
    const targetId = users[to];
    if (targetId) io.to(targetId).emit("private-message", { from: socket.username, text });
  });

  socket.on("group-message", msg => {
    io.emit("group-message", msg);
  });

  socket.on("disconnect", () => {
    for (const [user, id] of Object.entries(users)) {
      if (id === socket.id) delete users[user];
    }
    io.emit("online-users", Object.keys(users));
  });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
