export type KeyMode = "byok" | "server";

/**
 * ModelSelect (Provider+Model selection: why named: this is the minimal “routing” info to decide which LLM to call)
 */
export type ModelSelect = {
  provider: string; // plugin id (e.g., "google", "openai", "anthropic", "ollama")
  model: string;

  // keyMode: byok = user-provided key, server = use Worker secrets
  keyMode: KeyMode;

  // BYOK only
  apiKey?: string;

  // OpenAI-compatible providers (Ollama / LM Studio / proxies, etc.)
  baseURL?: string;

  // Optional: Cloudflare AI Gateway wrapping
  useGateway?: boolean;

  // Optional: hints for OpenAI-compatible providers
  supportsStructuredOutputs?: boolean;
};
