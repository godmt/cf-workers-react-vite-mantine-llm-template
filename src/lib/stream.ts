import { buildModelSelect, type UISettings } from "./settings";
import { callStream } from "./api";

export async function streamText(
  settings: UISettings,
  prompt: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const req = { ...buildModelSelect(settings), prompt };
  const res = await callStream(req);

  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) onChunk(decoder.decode(value, { stream: true }));
  }
}
