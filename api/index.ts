import type { IncomingMessage, ServerResponse } from "http";
import { connectDb, createApp } from "../apps/api/src/app";

const app = createApp();

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await connectDb();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
