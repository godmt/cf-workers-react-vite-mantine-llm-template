import type { LanguageModelV1 } from "ai";
import type { Env } from "../env";

export type ProviderPlugin = {
  id: string;
  label: string;

  // UI hints
  keyLabel: string;
  keyOptional?: boolean;

  needsBaseUrl?: boolean;
  baseUrlLabel?: string;
  defaultBaseUrl?: string;

  // Defaults
  defaultModelEnv?: keyof Env;
  defaultModelFallback: string;

  modelSuggestions: string[];

  // Feature flags (best-effort; providers may still vary per model)
  supportsStreaming?: boolean;
  supportsTools?: boolean;
  supportsStructuredOutputs?: boolean;

  createModel: (args: {
    model: string;
    apiKey?: string;
    baseURL?: string;
    supportsStructuredOutputs?: boolean;
    env: Env;
  }) => LanguageModelV1;
};
