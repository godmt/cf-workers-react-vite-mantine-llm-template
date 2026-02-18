import { Alert, Button, Group, Stack, Text, Textarea } from "@mantine/core";
import { useRef, useState } from "react";
import type { ProviderInfo } from "../../shared/providerInfo";
import type { UISettings } from "../lib/settings";
import { streamText } from "../lib/stream";

type Props = {
  providers: ProviderInfo[];
  settings: UISettings;
  defaultPrompt: string;
};

export function StreamPanel({ settings, defaultPrompt }: Props) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    setOutput("");

    const ac = new AbortController();
    abortRef.current = ac;

    try {
      await streamText(
        settings,
        prompt,
        (chunk) => setOutput((prev) => prev + chunk),
        ac.signal,
      );
    } catch (e) {
      if (ac.signal.aborted) return;
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  return (
    <Stack>
      {error ? (
        <Alert title="Error" color="red">
          {error}
        </Alert>
      ) : null}

      <Text size="sm" c="dimmed">
        /api/stream は「ただのテキストストリーム」です（SSEではありません）。
      </Text>

      <Textarea
        label="Prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.currentTarget.value)}
        autosize
        minRows={4}
      />

      <Group>
        <Button onClick={run} loading={busy}>
          Stream
        </Button>
        <Button variant="light" color="gray" onClick={stop} disabled={!busy}>
          Stop
        </Button>
      </Group>

      <Textarea label="Streaming output" value={output} readOnly minRows={10} autosize />
    </Stack>
  );
}
