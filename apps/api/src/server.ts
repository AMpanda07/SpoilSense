import { config } from "./config";
import { connectDb, createApp } from "./app";

async function main() {
  await connectDb();
  console.log("[API] Connected to MongoDB");

  const app = createApp();

  app.listen(config.port, () => {
    console.log(`[API] SPOIL-SENSE API running on http://localhost:${config.port} (env: ${config.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error("[API] Fatal error:", err);
  process.exit(1);
});
