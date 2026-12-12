import { z } from "zod";
import {
  LLMProvider,
  GenerateStructuredInput,
  ZodLikeSchema,
  LLMUnavailableError,
} from "./adapter";

/**
 * MockLLMProvider — rule-based deterministic pseudo-reasoning.
 * Makes the demo work fully offline with no API key.
 *
 * Produces structured output matching expected schemas based on keyword
 * extraction from the user prompt. Suitable for a hackathon demo.
 */

export const MockActionPlanSchema = z.object({
  caseSummary: z.string(),
  evidenceRefs: z.array(z.string()),
  possibleCauses: z.array(z.string()),
  recommendedAction: z.object({
    actionType: z.enum([
      "PRIORITISE_ROTATION",
      "INCREASE_VISIBILITY",
      "MARKDOWN_PROPOSAL",
      "TRANSFER_PROPOSAL",
      "REQUEST_INSPECTION",
      "CONTACT_SUPPLIER",
      "MARK_FOR_REVIEW",
    ]),
    title: z.string(),
    rationale: z.string(),
    expectedImpact: z.string().optional(),
    assumptions: z.array(z.string()),
  }),
  uncertainties: z.array(z.string()),
  approvalRequired: z.literal(true),
});

export type MockActionPlan = z.infer<typeof MockActionPlanSchema>;

export class MockLLMProvider implements LLMProvider {
  readonly name = "mock";
  readonly model = "mock-rules-v1";

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async generateStructured<T>(input: GenerateStructuredInput<T>): Promise<T> {
    // Simulate a realistic delay
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Try to interpret the prompt as a risk-case investigation
    const plan = this.deriveActionPlan(input.user);
    const validated = input.schema.safeParse(plan);
    if (!validated.success) {
      // Fall through to a generic valid response if the schema doesn't match
      throw new LLMUnavailableError("Mock provider cannot produce schema-conformant output for this prompt");
    }
    return validated.data as T;
  }

  private deriveActionPlan(prompt: string): unknown {
    const lower = prompt.toLowerCase();

    // Extract hints from prompt
    const hasExpiry = lower.includes("expiry") || lower.includes("expir");
    const hasZeroSales = lower.includes("zero sales") || lower.includes("no sales");
    const hasExcursion = lower.includes("temperature") || lower.includes("excursion") || lower.includes("storage");
    const hasLowVelocity = lower.includes("slow") || lower.includes("low velocity") || lower.includes("not selling");

    // Pick an action type based on signals
    let actionType: MockActionPlan["recommendedAction"]["actionType"];
    let title: string;
    let rationale: string;

    if (hasExcursion) {
      actionType = "REQUEST_INSPECTION";
      title = "Request physical quality inspection after storage excursion";
      rationale =
        "Storage readings show an excursion. A visual/physical check by staff is required before deciding on markdown or disposal. This proposal does not judge food safety.";
    } else if (hasZeroSales) {
      actionType = "MARK_FOR_REVIEW";
      title = "Mark batch for review: zero sales recorded";
      rationale =
        "No sales recorded in the analysis window. The stock is not moving. A human should confirm whether the display, pricing, or demand is the issue.";
    } else if (hasExpiry && hasLowVelocity) {
      actionType = "MARKDOWN_PROPOSAL";
      title = "Manager-reviewed markdown proposal to accelerate sales";
      rationale =
        "Batch is approaching expiry with slow velocity. A manager-reviewed markdown can increase the chance of selling before expiry. Pricing decision stays with the manager.";
    } else if (hasExpiry) {
      actionType = "PRIORITISE_ROTATION";
      title = "Prioritise shelf rotation / FEFO check";
      rationale =
        "Batch is nearing expiry. Rotating stock so the shortest-dated items are sold first reduces the chance of unsold waste.";
    } else {
      actionType = "INCREASE_VISIBILITY";
      title = "Increase visibility / prioritise selling";
      rationale =
        "Stock cover exceeds target. Placing the batch in a more visible location or prioritising it in the daily sell plan can help clear stock.";
    }

    return {
      caseSummary: this.deriveSummary(prompt),
      evidenceRefs: this.extractEvidenceRefs(prompt),
      possibleCauses: this.deriveCauses({ hasExpiry, hasZeroSales, hasExcursion, hasLowVelocity }),
      recommendedAction: {
        actionType,
        title,
        rationale,
        expectedImpact: "Operational estimate only — no guarantee of outcome.",
        assumptions: [
          "Data quality is sufficient for this recommendation.",
          "Retailer has capacity to execute the action.",
        ],
      },
      uncertainties: [
        "Sales velocity is an estimate based on recent history; demand may vary.",
        "LLM (mock) cannot verify product quality from data alone.",
      ],
      approvalRequired: true,
    };
  }

  private deriveSummary(prompt: string): string {
    // Take the first 2 sentences of the prompt (or the whole prompt if short)
    const cleaned = prompt.replace(/\s+/g, " ").trim();
    const sentences = cleaned.split(/(?<=[.!?])\s+/);
    return sentences.slice(0, 2).join(" ").slice(0, 400);
  }

  private extractEvidenceRefs(prompt: string): string[] {
    // Extract 24-hex ObjectIds mentioned in the prompt
    const matches = prompt.match(/\b[0-9a-f]{24}\b/gi) ?? [];
    return Array.from(new Set(matches)).slice(0, 10);
  }

  private deriveCauses(signals: {
    hasExpiry: boolean;
    hasZeroSales: boolean;
    hasExcursion: boolean;
    hasLowVelocity: boolean;
  }): string[] {
    const causes: string[] = [];
    if (signals.hasExpiry) causes.push("Batch approaching or past expiry/best-before date.");
    if (signals.hasZeroSales) causes.push("No recent sales — pricing, placement or demand issue.");
    if (signals.hasExcursion) causes.push("Storage temperature/humidity excursion may have affected quality.");
    if (signals.hasLowVelocity) causes.push("Sales velocity below stock cover target — overstocked relative to demand.");
    if (causes.length === 0) causes.push("Insufficient data to identify a specific cause; manual review suggested.");
    return causes;
  }
}