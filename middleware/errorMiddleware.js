// middleware/errorMiddleware.js - centralized error handling

// Runs when no route matches the request URL
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Runs whenever next(error) is called or an error is thrown in a route
// Express recognises it as an error handler because it has 4 parameters
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "ValidationError") {
    // Mongoose schema validation failed (e.g. empty title, wrong status)
    statusCode = 400;
    // (a wrong data type, e.g. an invalid date, is reported in a friendlier way)
    message = Object.values(err.errors)
      .map((e) =>
        e.name === "CastError" ? `Invalid value for field '${e.path}'` : e.message
      )
      .join(", ");
  } else if (err.name === "CastError") {
    // A value could not be converted to the right type (e.g. invalid date)
    statusCode = 400;
    message = `Invalid value for field '${err.path}'`;
  } else if (err.type === "entity.parse.failed") {
    // The request body contained broken JSON
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  // Do not leak internal details for unexpected server errors
  if (statusCode === 500) {
    console.error(err);
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };
