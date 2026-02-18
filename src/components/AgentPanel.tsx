import { Alert, Button, Group, JsonInput, Stack, Switch, Text, Textarea } from "@mantine/core";
import { useState } from "react";
import type { ProviderInfo } from "../../shared/providerInfo";
import { buildModelSelect, type UISettings } from "../lib/settings";
import { callAgent } from "../lib/api";

type Props = {
  providers: ProviderInfo[];
  settings: UISettings;
  defaultPrompt: string;
};

export function AgentPanel({ settings, defaultPrompt }: Props) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enableTools, setEnableTools] = useState(true);

  const [json, setJson] = useState("");
  const [steps, setSteps] = useState("");
  const [usage, setUsage] = useState("");

  async function run() {
    setBusy(true);
    setError(null);
    setJson("");
    setSteps("");
    setUsage("");

    try {
      const modelSelect = buildModelSelect(settings);
      const res = await callAgent({
        ...modelSelect,
        prompt,
        // enableTools is optional; Worker can ignore if provider doesn't support tools.
        enableTools,
      } as any);
      setJson(JSON.stringify(res.object, null, 2));
      if (res.steps) setSteps(JSON.stringify(res.steps, null, 2));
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
        Tools + Structured Outputs を同居させるサンプルです（モデルが対応している必要あり）。
      </Text>

      <Textarea
        label="Prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.currentTarget.value)}
        autosize
        minRows={4}
      />

      <Group>
        <Switch checked={enableTools} onChange={(e) => setEnableTools(e.currentTarget.checked)} label="Enable tools" />
        <Button onClick={run} loading={busy}>
          Run agent
        </Button>
      </Group>

      <JsonInput label="Result object" value={json} onChange={setJson} autosize minRows={10} />

      {steps ? <JsonInput label="Steps (raw)" value={steps} onChange={setSteps} autosize minRows={8} /> : null}
      {usage ? <JsonInput label="Usage (raw)" value={usage} onChange={setUsage} autosize minRows={6} /> : null}
    </Stack>
  );
}
