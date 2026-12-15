// controllers/taskController.js - business logic for all task endpoints
const Task = require("../models/taskModel");

// ---------- Helper functions ----------

// A MongoDB ObjectId is exactly 24 hexadecimal characters
const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Create an error object that carries an HTTP status code
// (the error middleware reads error.statusCode)
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Escape special regex characters so the search text is treated as plain text
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Sort options allowed in /api/tasks?sort=...
const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDateAsc: { dueDate: 1, createdAt: -1 },
  dueDateDesc: { dueDate: -1, createdAt: -1 },
};

// Only these fields can be set by the client (prevents unwanted fields)
const ALLOWED_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
  "category",
];

// Optional fields that can be cleared by sending null or ""
const CLEARABLE_FIELDS = ["description", "dueDate", "category"];

// ---------- 1. Create a task ----------
// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const body = req.body || {};
    const taskData = {};

    for (const field of ALLOWED_FIELDS) {
      const value = body[field];
      // Ignore missing values and empty optional values
      if (value === undefined) continue;
      if (CLEARABLE_FIELDS.includes(field) && (value === null || value === "")) continue;
      taskData[field] = value;
    }

    // Mongoose validates the data (required title, enum values) when saving
    const task = await Task.create(taskData);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- 2. Get all tasks (filter + search + sort + pagination) ----------
// GET /api/tasks?status=Pending&priority=High&category=Study&search=assign&sort=latest&page=1&limit=5
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, category, search, sort, page, limit } = req.query;
    const filter = {};

    // Filters - each one is validated, and all of them can be combined
    if (status !== undefined) {
      if (!Task.STATUS_VALUES.includes(status)) {
        throw createError("Invalid status. Use Pending, In Progress or Completed", 400);
      }
      filter.status = status;
    }

    if (priority !== undefined) {
      if (!Task.PRIORITY_VALUES.includes(priority)) {
        throw createError("Invalid priority. Use Low, Medium or High", 400);
      }
      filter.priority = priority;
    }

    if (category !== undefined) {
      if (!Task.CATEGORY_VALUES.includes(category)) {
        throw createError("Invalid category. Use Personal, Work or Study", 400);
      }
      filter.category = category;
    }

    // Search by title (case-insensitive, partial match)
    if (search !== undefined && String(search).trim() !== "") {
      filter.title = { $regex: escapeRegex(String(search).trim()), $options: "i" };
    }

    // Sorting (default: latest first)
    const sortKey = sort === undefined ? "latest" : sort;
    if (!SORT_OPTIONS[sortKey]) {
      throw createError(
        "Invalid sort. Use latest, oldest, dueDateAsc or dueDateDesc",
        400
      );
    }

    // Pagination (default: page 1, 10 tasks per page, max 100 per page)
    const pageNumber = page === undefined ? 1 : Number(page);
    const limitNumber = limit === undefined ? 10 : Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw createError("Page must be a positive whole number", 400);
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw createError("Limit must be a whole number between 1 and 100", 400);
    }

    const skip = (pageNumber - 1) * limitNumber;

    // Run both queries: the page of tasks and the total matching count
    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(SORT_OPTIONS[sortKey]).skip(skip).limit(limitNumber),
      Task.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Tasks retrieved successfully",
      count: tasks.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- 3. Get a single task ----------
// GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw createError("Invalid task ID", 400);
    }

    const task = await Task.findById(id);

    if (!task) {
      throw createError("Task not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Task retrieved successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- 4. Update a task ----------
// PATCH /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw createError("Invalid task ID", 400);
    }

    const body = req.body || {};
    const setFields = {}; // fields to change
    const unsetFields = {}; // optional fields to remove

    for (const field of ALLOWED_FIELDS) {
      const value = body[field];
      if (value === undefined) continue;

      if (CLEARABLE_FIELDS.includes(field) && (value === null || value === "")) {
        unsetFields[field] = "";
      } else {
        setFields[field] = value;
      }
    }

    if (Object.keys(setFields).length === 0 && Object.keys(unsetFields).length === 0) {
      throw createError("Please provide at least one valid field to update", 400);
    }

    // Title must not be empty when it is being updated
    if (
      setFields.title !== undefined &&
      (typeof setFields.title !== "string" || setFields.title.trim() === "")
    ) {
      throw createError("Title cannot be empty", 400);
    }

    const updateQuery = {};
    if (Object.keys(setFields).length > 0) updateQuery.$set = setFields;
    if (Object.keys(unsetFields).length > 0) updateQuery.$unset = unsetFields;

    // new: true -> return the updated task, runValidators: true -> apply schema rules
    const task = await Task.findByIdAndUpdate(id, updateQuery, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      throw createError("Task not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- 5. Delete a task ----------
// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw createError("Invalid task ID", 400);
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      throw createError("Task not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- 6. Task statistics ----------
// GET /api/tasks/stats
const getTaskStats = async (req, res, next) => {
  try {
    // Group tasks by status and count each group
    const groups = await Task.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Start every count at 0 so missing statuses still appear in the result
    const stats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    };

    groups.forEach((group) => {
      stats.total += group.count;
      if (group._id === "Pending") stats.pending = group.count;
      if (group._id === "In Progress") stats.inProgress = group.count;
      if (group._id === "Completed") stats.completed = group.count;
    });

    res.status(200).json({
      success: true,
      message: "Task statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- 7. Overdue tasks ----------
// GET /api/tasks/overdue
// Overdue = due date is in the past and the task is not completed
const getOverdueTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({
      dueDate: { $lt: new Date() },
      status: { $ne: "Completed" },
    }).sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      message: "Overdue tasks retrieved successfully",
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
  getOverdueTasks,
};
