import { Alert, Button, Group, JsonInput, Stack, Text, Textarea } from "@mantine/core";
import { useState } from "react";
import type { ProviderInfo } from "../../shared/providerInfo";
import { buildModelSelect, type UISettings } from "../lib/settings";
import { callStructured } from "../lib/api";

type Props = {
  providers: ProviderInfo[];
  settings: UISettings;
  defaultPrompt: string;
  onPromptChange?: (p: string) => void;
};

export function StructuredPanel({ settings, defaultPrompt, onPromptChange }: Props) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [json, setJson] = useState<string>("");
  const [usage, setUsage] = useState<string>("");

  async function run() {
    setBusy(true);
    setError(null);
    setUsage("");

    try {
      const modelSelect = buildModelSelect(settings);
      const res = await callStructured({
        ...modelSelect,
        prompt,
      });
      setJson(JSON.stringify(res.object, null, 2));
      if (res.usage) setUsage(JSON.stringify(res.usage, null, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack>
      {error ? (
        <Alert title="Error" color="red">
          {error}
        </Alert>
      ) : null}

      <Text size="sm" c="dimmed">
        Zod schemaに沿って JSON を返します（AI SDKのStructured Outputs）。
      </Text>

      <Textarea
        label="Prompt"
        value={prompt}
        onChange={(e) => {
          const v = e.currentTarget.value;
          setPrompt(v);
          onPromptChange?.(v);
        }}
        autosize
        minRows={4}
      />

      <Group>
        <Button onClick={run} loading={busy}>
          Generate JSON
        </Button>
      </Group>

      <JsonInput label="Result object" value={json} onChange={setJson} autosize minRows={10} />

      {usage ? <JsonInput label="Usage (raw)" value={usage} onChange={setUsage} autosize minRows={6} /> : null}
    </Stack>
  );
}
