import type { ModelSelect } from "../../shared/apiTypes";
import type { DemoObject } from "../../shared/demoSchema";
import type { AgentObject } from "../../shared/agentSchema";

export type { ModelSelect };

export type StructuredRequest = ModelSelect & { prompt: string; messages?: unknown[] };
export type StreamRequest = ModelSelect & { prompt: string; messages?: unknown[] };
export type AgentRequest = ModelSelect & { prompt: string; messages?: unknown[] };

async function postJson<TReq, TRes>(url: string, req: TReq): Promise<TRes> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req),
  });

  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
  return (await res.json()) as TRes;
}

export async function callStructured(
  req: StructuredRequest,
): Promise<{ object: DemoObject; usage?: unknown }> {
  return await postJson("/api/structured", req);
}

export async function callAgent(
  req: AgentRequest,
): Promise<{ object: AgentObject; steps?: unknown; usage?: unknown }> {
  return await postJson("/api/agent", req);
}

/**
 * Streaming endpoint returns a text stream (NOT SSE). We keep it simple for SPA demos.
 * You can upgrade it to SSE or AI SDK data streams later if you prefer.
 */
export async function callStream(req: StreamRequest): Promise<Response> {
  const res = await fetch("/api/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
  return res;
}
