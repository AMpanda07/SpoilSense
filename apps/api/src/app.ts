import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { config } from "./config";
import { errorHandler } from "./middleware";
import routes from "./routes";

let connectionPromise: Promise<typeof mongoose> | null = null;

/**
 * Connect to MongoDB, reusing the existing connection across serverless invocations.
 */
export async function connectDb(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(config.mongoUri).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  return connectionPromise;
}

/**
 * Create and configure the Express application.
 */
export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(rateLimit({ windowMs: 60_000, limit: 300 }));

  app.use("/api/v1", routes);

  app.use(errorHandler);

  return app;
}
