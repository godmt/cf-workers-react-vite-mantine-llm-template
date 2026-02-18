import { useEffect, useMemo, useState } from "react";
import { AppShell, Badge, Container, Grid, Group, Paper, Tabs, Text, Title } from "@mantine/core";

import { ColorSchemeToggle } from "./components/ColorSchemeToggle";
import { SettingsPanel } from "./components/SettingsPanel";
import { StructuredPanel } from "./components/StructuredPanel";
import { StreamPanel } from "./components/StreamPanel";
import { AgentPanel } from "./components/AgentPanel";

import { load, save } from "./lib/storage";
import { fetchProviders } from "./lib/providerApi";
import type { ProviderInfo } from "../shared/providerInfo";
import { applyProviderDefaults, type UISettings } from "./lib/settings";

const STORAGE_KEY = "settings:v4";

const DEFAULT_SETTINGS: UISettings = {
  provider: "",
  model: "",
  keyMode: "byok",
  useGateway: false,
  vault: {},
  supportsStructuredOutputs: true,
};

export default function App() {
  const [tab, setTab] = useState<string>("structured");
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [settings, setSettings] = useState<UISettings>(() => load<UISettings>(STORAGE_KEY, DEFAULT_SETTINGS));

  const activeProvider = useMemo(() => {
    return providers.find((p) => p.id === settings.provider) ?? providers[0];
  }, [providers, settings.provider]);

  const enabledTabs = useMemo(() => {
    const p = activeProvider;
    const tabs: { value: string; label: string; enabled: boolean }[] = [];
    tabs.push({ value: "structured", label: "Structured", enabled: !!p?.supportsStructuredOutputs });
    tabs.push({ value: "stream", label: "Streaming", enabled: !!p?.supportsStreaming });
    tabs.push({ value: "agent", label: "Tools", enabled: !!p?.supportsTools });
    const filtered = tabs.filter((t) => t.enabled);
    return filtered.length ? filtered : tabs; // fallback: show all if unknown
  }, [activeProvider]);

  const showStructured = enabledTabs.some((t) => t.value === "structured");
  const showStream = enabledTabs.some((t) => t.value === "stream");
  const showAgent = enabledTabs.some((t) => t.value === "agent");

    // If current tab is not supported by the provider, jump to the first supported tab.
  useEffect(() => {
    if (!enabledTabs.some((t) => t.value === tab)) {
      setTab(enabledTabs[0]?.value ?? "structured");
    }
  }, [enabledTabs, tab]);

  // Fetch provider metadata from the Worker (the Worker is the source of truth).
  useEffect(() => {
    let cancelled = false;
    fetchProviders()
      .then((p) => {
        if (cancelled) return;
        setProviders(p);
        setSettings((s) => applyProviderDefaults({ ...s }, p));
      })
      .catch(() => {
        // Offline / worker not running: keep defaults (UI still loads).
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    save(STORAGE_KEY, settings);
  }, [settings]);

  const header = useMemo(
    () => (
      <AppShell.Header>
        <Container size="lg" h="100%">
          <Group justify="space-between" h="100%" py="sm">
            <Group gap="sm">
              <Title order={3}>LLM SPA Template</Title>
              <Badge variant="light">Workers + Vite + Mantine</Badge>
            </Group>

            <Group gap="sm">
              <ColorSchemeToggle />
            </Group>
          </Group>
        </Container>
      </AppShell.Header>
    ),
    [],
  );

  const structuredPrompt = "Return a tiny JSON object that matches the schema and is interesting.";
  const agentPrompt = "Using tools if needed, produce the requested JSON object.";

  return (
    <AppShell header={{ height: 72 }} padding="md">
      {header}

      <AppShell.Main>
        <Container size="lg">
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, md: 4 }}>
              <Paper withBorder radius="md" p="md">
                <SettingsPanel providers={providers} value={settings} onChange={setSettings} />
                {providers.length === 0 ? (
                  <Text c="dimmed" size="sm" mt="sm">
                    Provider list not loaded yet (or Worker is not running).
                  </Text>
                ) : null}
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 8 }}>
              <Paper withBorder radius="md" p="md">
                <Tabs value={tab} onChange={(v) => v && setTab(v)}>
                  <Tabs.List>
                    {enabledTabs.map((t) => (
                      <Tabs.Tab key={t.value} value={t.value}>
                        {t.label}
                      </Tabs.Tab>
                    ))}
                  </Tabs.List>

                  {showStructured ? (
                  <Tabs.Panel value="structured" pt="md">
                    <StructuredPanel providers={providers} settings={settings} defaultPrompt={structuredPrompt} />
                  </Tabs.Panel>
                  ) : null}

                  {showStream ? (
                  <Tabs.Panel value="stream" pt="md">
                    <StreamPanel providers={providers} settings={settings} defaultPrompt={"Tell me a short story."} />
                  </Tabs.Panel>
                  ) : null}

                  {showAgent ? (
                  <Tabs.Panel value="agent" pt="md">
                    <AgentPanel providers={providers} settings={settings} defaultPrompt={agentPrompt} />
                  </Tabs.Panel>
                  ) : null}
                </Tabs>
              </Paper>
            </Grid.Col>
          </Grid>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
