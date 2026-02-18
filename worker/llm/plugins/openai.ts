import { createOpenAI } from "@ai-sdk/openai";
import type { ProviderPlugin } from "../types";

export const plugin: ProviderPlugin = {
  id: "openai",
  label: "OpenAI",

  keyLabel: "OpenAI API key",
  keyOptional: false,

  defaultModelEnv: "DEFAULT_MODEL_OPENAI",
  defaultModelFallback: "gpt-4o-mini",
  modelSuggestions: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],

  supportsStreaming: true,
  supportsTools: true,
  supportsStructuredOutputs: true,

  createModel: ({ model, apiKey, env }) => {
    const key = apiKey ?? env.OPENAI_API_KEY;
    if (!key) throw new Error("Missing API key for OpenAI");
    const openai = createOpenAI({ apiKey: key });
    return openai(model);
  },
};