import express from "express";
import multer from "multer";
import path from "path";
import User from "../models/User.js";

const router = express.Router();

// upload config
const upload = multer({
  dest: path.join(process.cwd(), "backend", "uploads"),
});

// get profile
router.get("/:username", async (req, res) => {
  try {
    const u = await User.findOne({ username: req.params.username });
    if (!u) return res.status(404).json({ message: "Not found" });

    res.json({
      username: u.username,
      nickname: u.nickname,
      bio: u.bio,
      avatar: u.avatar,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// update profile
router.post("/update", upload.single("avatar"), async (req, res) => {
  try {
    const { username, nickname, bio } = req.body;
    const u = await User.findOne({ username });
    if (!u) return res.status(404).json({ message: "Not found" });

    if (nickname) u.nickname = nickname;
    if (bio) u.bio = bio;
    if (req.file) u.avatar = `/uploads/${req.file.filename}`;

    await u.save();
    res.json({
      message: "Updated",
      profile: {
        nickname: u.nickname,
        bio: u.bio,
        avatar: u.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
