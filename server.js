const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");

dotenv.config();
const app = express();
const PORT = process.env.PORT || 7970;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo_list";
app.use(express.json());
app.use(session({
  name: "tasklister.sid",
  secret: process.env.SESSION_SECRET || "change-this-session-secret-before-deployment",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGODB_URI, collectionName: "sessions" }),
  cookie: { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.get("/api/health", (req, res) => res.json({ message: "TaskLister API is running" }));

mongoose.connect(MONGODB_URI).then(() => {
  console.log("Connected to MongoDB");
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}).catch(error => {
  console.error("MongoDB connection failed:", error.message);
  console.error("Make sure MongoDB is running and your MONGODB_URI is correct.");
  process.exit(1);
});
