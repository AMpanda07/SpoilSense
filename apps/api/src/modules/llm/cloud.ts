import { LLMProvider, GenerateStructuredInput, LLMTimeoutError, LLMUnavailableError, LLMInvalidOutputError, type ZodLikeSchema } from "./adapter";
import { config } from "../../config";

/**
 * CloudLLMProvider — calls a provider-agnostic OpenAI-compatible endpoint.
 * Uses fetch so it works on Node 20+ with no additional SDK.
 * Validates output against the provided Zod-like schema.
 */

export class CloudLLMProvider implements LLMProvider {
  readonly name = "cloud";
  readonly model: string;
  private baseUrl: string;
  private apiKey: string;
  private timeoutMs: number;

  constructor(opts?: { model?: string; baseUrl?: string; apiKey?: string; timeoutMs?: number }) {
    this.model = opts?.model ?? config.llm.model;
    this.baseUrl = (opts?.baseUrl ?? config.llm.baseUrl ?? "https://api.openai.com/v1").replace(/\/$/, "");
    this.apiKey = opts?.apiKey ?? config.llm.apiKey ?? "";
    this.timeoutMs = opts?.timeoutMs ?? 30000;
  }

  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    return true;
  }

  async generateStructured<T>(input: GenerateStructuredInput<T>): Promise<T> {
    if (!this.apiKey) throw new LLMUnavailableError("Missing LLM_API_KEY");

    const schemaDescription = this.describeSchema(input.schema);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: input.system },
            { role: "user", content: `${input.user}\n\nRespond with JSON matching this schema:\n${schemaDescription}` },
          ],
          temperature: input.temperature ?? 0.2,
          max_tokens: input.maxTokens ?? 1024,
          response_format: { type: "json_object" },
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        if (res.status === 429) {
          throw new LLMUnavailableError(`Provider quota exceeded: ${res.status}`);
        }
        throw new LLMUnavailableError(`Provider error ${res.status}: ${body.slice(0, 200)}`);
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = json.choices?.[0]?.message?.content;
      if (!content) throw new LLMInvalidOutputError("", "No content in provider response");

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        // Try to extract a JSON object from a wrapped response
        const match = content.match(/\{[\s\S]*\}/);
        if (match) {
          parsed = JSON.parse(match[0]);
        } else {
          throw new LLMInvalidOutputError(content);
        }
      }

      const validated = input.schema.safeParse(parsed);
      if (!validated.success) {
        throw new LLMInvalidOutputError(content, "Schema validation failed");
      }
      return validated.data as T;
    } catch (e) {
      if (e instanceof LLMUnavailableError || e instanceof LLMInvalidOutputError) throw e;
      if ((e as Error).name === "AbortError") throw new LLMTimeoutError();
      throw e;
    } finally {
      clearTimeout(timeout);
    }
  }

  private describeSchema(schema: ZodLikeSchema<unknown>): string {
    // Try to use zod's own description if available
    const anySchema = schema as unknown as { _def?: unknown; description?: string };
    if (typeof (anySchema as any)?.toJSON === "function") {
      try {
        return JSON.stringify((anySchema as any).toJSON(), null, 0).slice(0, 3000);
      } catch {
        /* fall through */
      }
    }
    return "A valid JSON object matching the expected shape.";
  }
}