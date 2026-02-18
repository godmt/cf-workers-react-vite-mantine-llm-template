import { Divider, Group, PasswordInput, Select, Stack, Switch, Text, TextInput } from "@mantine/core";
import type { ProviderInfo } from "../../shared/providerInfo";
import type { KeyMode } from "../../shared/apiTypes";
import { applyProviderDefaults, getProviderInfo, type UISettings } from "../lib/settings";

type Props = {
  providers: ProviderInfo[];
  value: UISettings;
  onChange: (next: UISettings) => void;
};

export function SettingsPanel({ providers, value, onChange }: Props) {
  const provider = getProviderInfo(providers, value.provider);

  const providerOptions = providers.map((p) => ({ value: p.id, label: p.label }));

  const keyModeData: Array<{ value: KeyMode; label: string }> = [
    { value: "byok", label: "BYOK (ブラウザで鍵を入力して送る)" },
    { value: "server", label: "Server secret (Worker側の環境変数)" },
  ];

  const vault = value.vault[value.provider] ?? {};

  function patchVault(patch: Partial<{ apiKey?: string; baseURL?: string }>) {
    onChange({
      ...value,
      vault: { ...value.vault, [value.provider]: { ...vault, ...patch } },
    });
  }

  function setProvider(nextProvider: string) {
    const next = applyProviderDefaults(
      {
        ...value,
        provider: nextProvider,
        // keep current model if user already typed one; applyProviderDefaults will fix empty.
      },
      providers,
    );
    onChange(next);
  }

  const modelSuggestions = (provider?.modelSuggestions ?? []).map((m) => ({ value: m, label: m }));

  return (
    <Stack gap="sm">
      <Select
        label="Provider"
        placeholder={providers.length ? "Select provider" : "Worker not running?"}
        data={providerOptions}
        value={value.provider || null}
        onChange={(v) => v && setProvider(v)}
        searchable
        nothingFoundMessage="No providers"
      />

      <TextInput
        label="Model"
        placeholder={provider?.defaultModel ?? "model-id"}
        value={value.model}
        onChange={(e) => onChange({ ...value, model: e.currentTarget.value })}
      />

      {modelSuggestions.length ? (
        <Select
          label="Model (quick pick)"
          placeholder="Pick from suggestions"
          data={modelSuggestions}
          value={null}
          onChange={(v) => v && onChange({ ...value, model: v })}
          searchable
        />
      ) : null}

      <Select
        label="Key mode"
        data={keyModeData}
        value={value.keyMode}
        onChange={(v) => v && onChange({ ...value, keyMode: v as KeyMode })}
      />

      {value.keyMode === "byok" ? (
        <PasswordInput
          label={provider?.keyLabel ?? "API key"}
          placeholder={provider?.keyOptional ? "(optional)" : "Required in BYOK mode"}
          value={vault.apiKey ?? ""}
          onChange={(e) => patchVault({ apiKey: e.currentTarget.value })}
        />
      ) : (
        <Text size="sm" c="dimmed">
          Server secret モードでは、Worker側の環境変数を設定してください。
        </Text>
      )}

      {provider?.needsBaseUrl ? (
        <TextInput
          label={provider.baseUrlLabel ?? "Base URL"}
          placeholder={provider.defaultBaseUrl ?? "http://localhost:11434/v1"}
          value={vault.baseURL ?? ""}
          onChange={(e) => patchVault({ baseURL: e.currentTarget.value })}
        />
      ) : null}

      {provider?.needsBaseUrl ? (
        <Switch
          label="Assume structured outputs supported (OpenAI-compatible / local)"
          checked={value.supportsStructuredOutputs ?? true}
          onChange={(e) => onChange({ ...value, supportsStructuredOutputs: e.currentTarget.checked })}
        />
      ) : null}

      <Divider />

      <Group justify="space-between">
        <Text size="sm">Cloudflare AI Gateway</Text>
        <Switch
          checked={value.useGateway}
          onChange={(e) => onChange({ ...value, useGateway: e.currentTarget.checked })}
        />
      </Group>

      <Text size="xs" c="dimmed">
        AI Gatewayはログ/レート制御/キャッシュなどを“経路”として追加できます（設定はWorker側）。
      </Text>
    </Stack>
  );
}
