import { config } from "./config";
import { connectDb, createApp, isDemoMode } from "./app";

async function main() {
  if (isDemoMode) {
    console.log("[API] Running in in-memory demo mode (MongoDB disabled)");
  } else {
    await connectDb();
    console.log("[API] Connected to MongoDB");
  }

  const app = createApp();

  app.listen(config.port, () => {
    console.log(`[API] SPOIL-SENSE API running on http://localhost:${config.port} (env: ${config.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error("[API] Fatal error:", err);
  process.exit(1);
});
