import express from "express";

const router = express.Router();

// simple placeholder; group history could be stored in DB later
router.get("/group", async (req, res) => {
  res.json([]);
});

export default router;
