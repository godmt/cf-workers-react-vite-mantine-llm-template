import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { ProviderPlugin } from "../types";

export const plugin: ProviderPlugin = {
  id: "google",
  label: "Google Gemini",

  keyLabel: "Google API key",
  keyOptional: false,

  defaultModelEnv: "DEFAULT_MODEL_GOOGLE",
  defaultModelFallback: "gemini-2.5-flash",
  modelSuggestions: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],

  supportsStreaming: true,
  supportsTools: true,
  supportsStructuredOutputs: true,

  createModel: ({ model, apiKey, env }) => {
    const key = apiKey ?? env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!key) throw new Error("Missing API key for Google");
    const google = createGoogleGenerativeAI({ apiKey: key });
    return google(model);
  },
};