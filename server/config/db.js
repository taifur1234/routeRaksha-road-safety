import mongoose from "mongoose";

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/black-spot-ai";

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB unavailable. Check MONGO_URI and database access.");
    throw error;
  }
}

function getMongoStatus() {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];

  return {
    state: states[mongoose.connection.readyState] || "unknown",
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
}

export { connectDB, getMongoStatus };
