const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, "Task title is required"], trim: true, maxlength: [120, "Task title cannot exceed 120 characters"] },
  completed: { type: Boolean, default: false },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });

module.exports = mongoose.model("Task", taskSchema);
