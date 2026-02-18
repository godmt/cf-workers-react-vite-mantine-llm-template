import { createAnthropic } from "@ai-sdk/anthropic";
import type { ProviderPlugin } from "../types";

export const plugin: ProviderPlugin = {
  id: "anthropic",
  label: "Anthropic Claude",

  keyLabel: "Anthropic API key",
  keyOptional: false,

  defaultModelEnv: "DEFAULT_MODEL_ANTHROPIC",
  defaultModelFallback: "claude-3-5-sonnet-latest",
  modelSuggestions: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],

  supportsStreaming: true,
  supportsTools: true,
  supportsStructuredOutputs: true,

  createModel: ({ model, apiKey, env }) => {
    const key = apiKey ?? env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("Missing API key for Anthropic");
    const anthropic = createAnthropic({ apiKey: key });
    return anthropic(model);
  },
};