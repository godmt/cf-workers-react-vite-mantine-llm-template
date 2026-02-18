/**
 * Env (Cloudflare Worker bindings: why named: Cloudflare calls this object Env)
 */
export interface Env {
  // Cloudflare AI Gateway (authenticated gateway)
  AIGATEWAY_NAME?: string;
  AIGATEWAY_ACCOUNT_ID?: string;
  AIGATEWAY_API_TOKEN?: string;

  // Defaults for UI/autoselection
  DEFAULT_PROVIDER?: string;
  DEFAULT_MODEL_GOOGLE?: string;
  DEFAULT_MODEL_OPENAI?: string;
  DEFAULT_MODEL_ANTHROPIC?: string;
  DEFAULT_MODEL_OLLAMA?: string;
  DEFAULT_MODEL_LMSTUDIO?: string;

  // Provider secrets (server-mode)
  GOOGLE_GENERATIVE_AI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;

  // Ollama / local OpenAI-compatible helpers (optional)
  DEFAULT_OLLAMA_BASE_URL?: string;
  DEFAULT_LMSTUDIO_BASE_URL?: string;
}
