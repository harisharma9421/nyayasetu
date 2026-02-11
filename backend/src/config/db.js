import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

mongoose.set("strictQuery", true);

export const connectDB = async () => {
  try {
    await mongoose.connect(env.mongoUri, {
      dbName: "nyayasetu",
      autoIndex: env.nodeEnv !== "production"
    });
    // Connection successful – log in a safe way (no full credentials)
    const safeUri = env.mongoUri.replace(/\/\/([^@]+)@/, "//***:***@");
    logger.info("[DB] Connected to MongoDB", { uri: safeUri, dbName: "nyayasetu" });
  } catch (err) {
    // Do not leak full error, just log internally
    logger.error("[DB] Failed to connect to MongoDB", { error: err.message });
    process.exit(1);
  }
};

