import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import type { ProviderPlugin } from "../types";

export const plugin: ProviderPlugin = {
  id: "ollama",
  label: "Ollama (local, OpenAI-compatible)",

  keyLabel: "API key (usually not needed)",
  keyOptional: true,

  needsBaseUrl: true,
  baseUrlLabel: "Ollama baseURL (ends with /v1)",
  defaultBaseUrl: "http://localhost:11434/v1",

  defaultModelEnv: "DEFAULT_MODEL_OLLAMA",
  defaultModelFallback: "llama3.2",
  modelSuggestions: ["llama3.2", "qwen2.5:14b", "deepseek-r1:7b"],

  supportsStreaming: true,
  supportsTools: true,
  supportsStructuredOutputs: false,

  createModel: ({ model, apiKey, baseURL, supportsStructuredOutputs, env }) => {
    const url = baseURL ?? env.DEFAULT_OLLAMA_BASE_URL ?? "http://localhost:11434/v1";
    const compat = createOpenAICompatible({
      name: "ollama",
      baseURL: url,
      apiKey: apiKey, // usually undefined
      supportsStructuredOutputs: supportsStructuredOutputs ?? false,
    });
    return compat(model);
  },
};
