import { LLMProvider } from "./adapter";
import { MockLLMProvider } from "./mock";
import { CloudLLMProvider } from "./cloud";
import { config } from "../../config";

let instance: LLMProvider | null = null;

export function getLLMProvider(): LLMProvider {
  if (instance) return instance;

  if (config.llm.provider === "cloud" && config.llm.apiKey) {
    instance = new CloudLLMProvider({
      model: config.llm.model,
      baseUrl: config.llm.baseUrl,
      apiKey: config.llm.apiKey,
    });
  } else {
    instance = new MockLLMProvider();
  }
  return instance;
}

export function resetLLMProvider() {
  instance = null;
}

export * from "./adapter";
export { MockLLMProvider, MockActionPlanSchema } from "./mock";
export { CloudLLMProvider } from "./cloud";