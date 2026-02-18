import { z } from "zod";

/**
 * Tool Calling demo output schema.
 * Keep it intentionally small so you can swap it for your own Zod schema.
 */
export const agentSchema = z.object({
  title: z.string().describe("A short title for the generated result"),
  summary: z.string().describe("One paragraph summary"),
  bullets: z.array(z.string()).min(3).max(8).describe("Key bullet points"),
});

export type AgentObject = z.infer<typeof agentSchema>;
