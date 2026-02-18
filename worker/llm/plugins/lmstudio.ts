import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import type { ProviderPlugin } from "../types";

export const plugin: ProviderPlugin = {
  id: "lmstudio",
  label: "LM Studio (local, OpenAI-compatible)",

  keyLabel: "API key (usually not needed)",
  keyOptional: true,

  needsBaseUrl: true,
  baseUrlLabel: "LM Studio baseURL (ends with /v1)",
  defaultBaseUrl: "http://localhost:1234/v1",

  defaultModelEnv: "DEFAULT_MODEL_LMSTUDIO",
  defaultModelFallback: "local-model",
  modelSuggestions: ["local-model"],

  // Best-effort flags. Exact support depends on the model + LM Studio settings.
  supportsStreaming: true,
  supportsTools: true,
  supportsStructuredOutputs: false,

  createModel: ({ model, apiKey, baseURL, supportsStructuredOutputs, env }) => {
    const url = baseURL ?? env.DEFAULT_LMSTUDIO_BASE_URL ?? "http://localhost:1234/v1";
    const compat = createOpenAICompatible({
      name: "lmstudio",
      baseURL: url,
      // LM Studio accepts any placeholder; keep optional for browser UX.
      apiKey: apiKey,
      supportsStructuredOutputs: supportsStructuredOutputs ?? false,
    });
    return compat(model);
  },
};
