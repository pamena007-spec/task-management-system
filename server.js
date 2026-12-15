// server.js - entry point of the application
const express = require("express");
const dotenv = require("dotenv");

// Load environment variables from the .env file (must run before other imports use them)
dotenv.config();

const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Middleware: parse incoming JSON request bodies
app.use(express.json());

// Health-check route - open http://localhost:5000 in the browser to test the server
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Task Management API is running",
  });
});

// All task endpoints start with /api/tasks
app.use("/api/tasks", taskRoutes);

// Handle unknown routes, then handle all errors (must be placed last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start listening for requests
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
