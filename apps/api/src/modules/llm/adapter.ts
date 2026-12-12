/**
 * LLM Adapter — provider-agnostic interface.
 * Cloud and Mock providers implement the same contract.
 * LLM is used ONLY for reasoning/explanation, never for deterministic calculations.
 */

export interface GenerateStructuredInput<T> {
  system: string;
  user: string;
  schema: ZodLikeSchema<T>;
  temperature?: number;
  maxTokens?: number;
}

export interface ZodLikeSchema<T> {
  parse(data: unknown): T;
  safeParse(data: unknown): { success: boolean; data?: T; error?: unknown };
}

export interface LLMProvider {
  readonly name: string;
  readonly model: string;
  generateStructured<T>(input: GenerateStructuredInput<T>): Promise<T>;
  isAvailable(): Promise<boolean>;
}

export class LLMTimeoutError extends Error {
  constructor(message = "LLM request timed out") {
    super(message);
    this.name = "LLMTimeoutError";
  }
}

export class LLMUnavailableError extends Error {
  constructor(message = "LLM provider unavailable") {
    super(message);
    this.name = "LLMUnavailableError";
  }
}

export class LLMInvalidOutputError extends Error {
  constructor(public rawOutput: string, message = "LLM output failed schema validation") {
    super(message);
    this.name = "LLMInvalidOutputError";
  }
}