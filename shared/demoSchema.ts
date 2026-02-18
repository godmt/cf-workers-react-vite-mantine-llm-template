import { z } from "zod";

// Structured Output schema for the demo.
// Edit this and the UI will still work as long as the Worker returns JSON.
export const demoSchema = z.object({
  title: z.string().describe("Short title for the result."),
  summary: z.string().describe("A concise summary."),
  bullets: z.array(z.string()).max(5).describe("Up to 5 key bullets."),
  nextActions: z
    .array(
      z.object({
        label: z.string().describe("Action name."),
        rationale: z.string().describe("Why this action matters.")
      })
    )
    .max(3)
    .describe("Up to 3 next actions.")
});

export type DemoObject = z.infer<typeof demoSchema>;
