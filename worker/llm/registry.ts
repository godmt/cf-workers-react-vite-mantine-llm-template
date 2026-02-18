import type { Env } from "../env";
import type { ProviderInfo } from "../../shared/providerInfo";
import type { ModelSelect } from "../../shared/apiTypes";
import { withCloudflareAiGateway } from "./gateway";
import type { ProviderPlugin } from "./types";

// Auto-discover provider plugins (Vite bundles this for the Worker build).
// Add a provider by adding ONE file to ./plugins that exports `plugin`.
const modules = import.meta.glob("./plugins/*.ts", { eager: true }) as Record<string, any>;

const plugins: ProviderPlugin[] = Object.values(modules)
  .map((m) => m.plugin as ProviderPlugin)
  .filter(Boolean);

function getPlugin(id: string): ProviderPlugin | undefined {
  return plugins.find((p) => p.id === id);
}

function pickDefaultProvider(env: Env): string {
  const fromEnv = (env.DEFAULT_PROVIDER ?? "").trim();
  if (fromEnv && getPlugin(fromEnv)) return fromEnv;
  return plugins[0]?.id ?? "google";
}

function pickDefaultModel(env: Env, p: ProviderPlugin): string {
  if (p.defaultModelEnv) {
    const v = String((env as any)[p.defaultModelEnv] ?? "").trim();
    if (v) return v;
  }
  return p.defaultModelFallback;
}

export function listProviders(env: Env): ProviderInfo[] {
  return plugins.map((p) => ({
    id: p.id,
    label: p.label,
    keyLabel: p.keyLabel,
    keyOptional: p.keyOptional,
    needsBaseUrl: p.needsBaseUrl,
    baseUrlLabel: p.baseUrlLabel,
    defaultBaseUrl: p.defaultBaseUrl,
    defaultModel: pickDefaultModel(env, p),
    modelSuggestions: p.modelSuggestions,
    supportsStreaming: p.supportsStreaming,
    supportsTools: p.supportsTools,
    supportsStructuredOutputs: p.supportsStructuredOutputs,
  }));
}

/**
 * Resolve a ModelSelect into an AI SDK LanguageModelV1.
 * - Provider is chosen by `select.provider` (plugin id).
 * - API key: BYOK uses select.apiKey, server uses Worker secrets (env vars per provider).
 * - baseURL: used by OpenAI-compatible providers.
 */
export function resolveModel(env: Env, select: ModelSelect) {
  const providerId = (select.provider ?? "").trim() || pickDefaultProvider(env);
  const plugin = getPlugin(providerId);
  if (!plugin) throw new Error(`Unknown provider: ${providerId}`);

  const modelId = (select.model ?? "").trim() || pickDefaultModel(env, plugin);

  // apiKey is either provided (BYOK) or fetched from env (server secrets)
  let apiKey: string | undefined = undefined;
  if (select.keyMode === "byok") {
    apiKey = (select.apiKey ?? "").trim() || undefined;
  } else {
    // server mode: plugin decides which env var to use inside createModel
    apiKey = undefined;
  }

  const baseURL = (select.baseURL ?? "").trim() || undefined;
  const supportsStructuredOutputs = select.supportsStructuredOutputs;

  const rawModel = plugin.createModel({
    model: modelId,
    apiKey,
    baseURL,
    supportsStructuredOutputs,
    env,
  });

  return withCloudflareAiGateway(env, rawModel, select.useGateway);
}
