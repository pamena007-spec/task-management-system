// models/taskModel.js - Mongoose schema and model for a Task
const mongoose = require("mongoose");

// Allowed values (also reused by the controller for query validation)
const STATUS_VALUES = ["Pending", "In Progress", "Completed"];
const PRIORITY_VALUES = ["Low", "Medium", "High"];
const CATEGORY_VALUES = ["Personal", "Work", "Study"];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title cannot be empty"],
      trim: true, // removes extra spaces so "   " counts as empty
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: "Status must be Pending, In Progress or Completed",
      },
      default: "Pending",
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: "Priority must be Low, Medium or High",
      },
      default: "Medium",
    },
    dueDate: {
      type: Date,
    },
    category: {
      type: String,
      enum: {
        values: CATEGORY_VALUES,
        message: "Category must be Personal, Work or Study",
      },
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

const Task = mongoose.model("Task", taskSchema);

// Make the allowed values available to other files
Task.STATUS_VALUES = STATUS_VALUES;
Task.PRIORITY_VALUES = PRIORITY_VALUES;
Task.CATEGORY_VALUES = CATEGORY_VALUES;

module.exports = Task;
