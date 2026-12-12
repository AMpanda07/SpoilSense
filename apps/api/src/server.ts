import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { config } from "./config";
import { errorHandler } from "./middleware";
import routes from "./routes";

async function main() {
  await mongoose.connect(config.mongoUri);
  console.log("[API] Connected to MongoDB");

  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(rateLimit({ windowMs: 60_000, limit: 300 }));

  app.use("/api/v1", routes);

  app.use(errorHandler);

  app.listen(config.port, () => {
    console.log(`[API] SPOIL-SENSE API running on http://localhost:${config.port} (env: ${config.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error("[API] Fatal error:", err);
  process.exit(1);
});