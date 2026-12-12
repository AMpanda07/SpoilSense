import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/spoilsense",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  llm: {
    provider: process.env.LLM_PROVIDER || "mock",
    apiKey: process.env.LLM_API_KEY,
    model: process.env.LLM_MODEL || "gpt-4o-mini",
    baseUrl: process.env.LLM_BASE_URL,
  },
  import: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxRows: 50000,
  },
  mockMode: process.env.MOCK_MODE === "true",
};