import { tool } from "ai";
import { z } from "zod";

/**
 * Example tools (safe + boring by design).
 * Replace these with your own business tools as needed.
 */
export const demoTools = {
  now_jst: tool({
    description: "Get the current date/time in JST (Asia/Tokyo) as a string.",
    inputSchema: z.object({}),
    execute: async () => {
      const iso = new Date().toISOString();
      const jst = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
      return { iso, jst };
    },
  }),

  add: tool({
    description: "Add two numbers (tiny calculator).",
    inputSchema: z.object({
      a: z.number(),
      b: z.number(),
    }),
    execute: async ({ a, b }) => ({ sum: a + b }),
  }),
};
