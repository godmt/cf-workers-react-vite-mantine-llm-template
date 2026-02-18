export type ProviderInfo = {
  id: string;
  label: string;

  // UI hints
  keyLabel: string;
  keyOptional?: boolean;

  needsBaseUrl?: boolean;
  baseUrlLabel?: string;
  defaultBaseUrl?: string;

  defaultModel: string;
  modelSuggestions: string[];

  // Feature flags (best-effort; providers may still vary per model)
  supportsStreaming?: boolean;
  supportsTools?: boolean;
  supportsStructuredOutputs?: boolean;
};
