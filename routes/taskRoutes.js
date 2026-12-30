const express = require("express");
const Task = require("../models/Task");
const requireAuth = require("../middleware/authMiddleware");
const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  try { res.json(await Task.find({ userId: req.session.userId }).sort({ createdAt: -1 })); }
  catch (error) { res.status(500).json({ message: "Could not fetch tasks" }); }
});

router.post("/", async (req, res) => {
  try {
    const title = req.body.title?.trim();
    if (!title) return res.status(400).json({ message: "Please enter a task title" });
    const priority = ["Low", "Medium", "High"].includes(req.body.priority) ? req.body.priority : "Medium";
    const task = await Task.create({ title, priority, userId: req.session.userId });
    res.status(201).json(task);
  } catch (error) { res.status(500).json({ message: "Could not create task" }); }
});

router.put("/:id", async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.title === "string") {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "Task title cannot be empty" });
      updates.title = title;
    }
    if (typeof req.body.completed === "boolean") updates.completed = req.body.completed;
    if (["Low", "Medium", "High"].includes(req.body.priority)) updates.priority = req.body.priority;
    const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.session.userId }, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) { res.status(400).json({ message: "Invalid task ID or update data" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (error) { res.status(400).json({ message: "Invalid task ID" }); }
});
module.exports = router;
