const mongoose = require("mongoose");
const MessageSchema = new mongoose.Schema({
  from: String,
  to: String, // username or "group"
  text: String,
  ts: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Message", MessageSchema);
