// routes/taskRoutes.js - maps URLs and HTTP methods to controller functions
const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
  getOverdueTasks,
} = require("../controllers/taskController");

// POST /api/tasks  -> create task
// GET  /api/tasks  -> get all tasks (supports filters, search, sort, pagination)
router.route("/").post(createTask).get(getTasks);

// IMPORTANT: special routes must come BEFORE "/:id",
// otherwise Express would treat "stats" and "overdue" as an ID.
router.get("/stats", getTaskStats);
router.get("/overdue", getOverdueTasks);

// GET / PATCH / DELETE /api/tasks/:id
router.route("/:id").get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
