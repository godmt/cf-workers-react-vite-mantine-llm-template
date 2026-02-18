import { ActionIcon, Tooltip, useComputedColorScheme, useMantineColorScheme } from "@mantine/core";

export function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme("dark");
  const next = computed === "dark" ? "light" : "dark";

  return (
    <Tooltip label={`Switch to ${next} mode`} position="bottom">
      <ActionIcon
        size="lg"
        variant="subtle"
        aria-label="Toggle color scheme"
        onClick={() => setColorScheme(next)}
      >
        <span style={{ fontSize: 18, lineHeight: 1 }}>{computed === "dark" ? "🌙" : "☀️"}</span>
      </ActionIcon>
    </Tooltip>
  );
}
