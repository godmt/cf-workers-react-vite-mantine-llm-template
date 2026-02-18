import type { ModelSelect, KeyMode } from "../../shared/apiTypes";
import type { ProviderInfo } from "../../shared/providerInfo";

export type ProviderVault = Record<
  string,
  {
    apiKey?: string;
    baseURL?: string;
  }
>;

/**
 * UISettings (Local UI state: why named: it stores extra per-provider values for a nicer UX)
 */
export type UISettings = {
  provider: string;
  model: string;
  keyMode: KeyMode;
  useGateway: boolean;

  // store BYOK/baseURL per provider locally, but only send the current provider to the Worker
  vault: ProviderVault;

  // OpenAI-compatible structured output hint (optional)
  supportsStructuredOutputs?: boolean;
};

export function getProviderInfo(
  providers: ProviderInfo[],
  providerId: string,
): ProviderInfo | undefined {
  return providers.find((p) => p.id === providerId);
}

export function buildModelSelect(settings: UISettings): ModelSelect {
  const v = settings.vault[settings.provider] ?? {};
  const apiKey = settings.keyMode === "byok" ? v.apiKey : undefined;

  return {
    provider: settings.provider,
    model: settings.model,
    keyMode: settings.keyMode,
    apiKey,
    baseURL: v.baseURL,
    useGateway: settings.useGateway || undefined,
    supportsStructuredOutputs: settings.supportsStructuredOutputs,
  };
}

export function applyProviderDefaults(
  settings: UISettings,
  providers: ProviderInfo[],
): UISettings {
  if (providers.length === 0) return settings;

  const p = getProviderInfo(providers, settings.provider) ?? providers[0];

  const next = { ...settings, provider: p.id };

  // model: if empty or invalid, use provider default
  const model = (next.model ?? "").trim();
  if (!model) next.model = p.defaultModel;

  // baseURL: fill default for base-url providers when empty
  if (p.needsBaseUrl) {
    const v = next.vault[p.id] ?? {};
    if (!v.baseURL && p.defaultBaseUrl) {
      next.vault = { ...next.vault, [p.id]: { ...v, baseURL: p.defaultBaseUrl } };
    }
  }

  return next;
}
