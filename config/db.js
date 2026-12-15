// config/db.js - MongoDB connection using Mongoose
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Stop early with a clear message if the connection string is missing
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined. Please check your .env file.");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    // Exit the app because it cannot work without a database
    process.exit(1);
  }
};

module.exports = connectDB;
