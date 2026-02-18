import { generateText } from "ai";
import type { Env } from "../env";
import type { ModelSelect } from "../../shared/apiTypes";
import { resolveModel, listProviders } from "../llm/registry";
import { jsonError, readJson } from "../utils/http";

type OpenAIMessage = { role: string; content?: any };

type Body = {
  model?: string;
  messages?: OpenAIMessage[];
  stream?: boolean;
};

function messagesToPrompt(messages: OpenAIMessage[]): string {
  const lines: string[] = [];
  for (const m of messages) {
    const role = (m.role ?? "user").toString();
    const content =
      typeof m.content === "string"
        ? m.content
        : Array.isArray(m.content)
          ? m.content.map((x) => (typeof x?.text === "string" ? x.text : "")).join("")
          : "";
    if (!content.trim()) continue;
    lines.push(`[${role}] ${content.trim()}`);
  }
  return lines.join("\n");
}

/**
 * Minimal OpenAI-compatible Chat Completions (non-stream).
 * This is intentionally tiny: it does NOT implement response_format, tool schemas, logprobs, etc.
 * Use /api/structured and /api/agent for first-class structured outputs + tools.
 */
export async function handleOpenAIChatCompletions(req: Request, env: Env): Promise<Response> {
  let body: Body;
  try {
    body = await readJson<Body>(req);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : String(e));
  }

  if (body.stream) {
    return jsonError("stream=true is not supported in this minimal endpoint. Use /api/stream instead.");
  }

  const modelStr = (body.model ?? "").trim();
  const messages = body.messages ?? [];
  if (!modelStr) return jsonError("Missing 'model'.");
  if (!Array.isArray(messages) || messages.length === 0) return jsonError("Missing 'messages'.");

  // provider routing: "provider:model" (e.g. "anthropic:claude-3-5-sonnet-latest")
  const providerList = listProviders(env).map((p) => p.id);
  let provider = env.DEFAULT_PROVIDER ?? "";
  let model = modelStr;

  const idx = modelStr.indexOf(":");
  if (idx > 0) {
    const pfx = modelStr.slice(0, idx);
    const rest = modelStr.slice(idx + 1);
    if (providerList.includes(pfx)) {
      provider = pfx;
      model = rest;
    }
  }

  provider = provider.trim() || providerList[0] || "google";
  model = model.trim();

  // BYOK via Authorization: Bearer xxx
  const auth = req.headers.get("authorization") ?? "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  const apiKey = m?.[1]?.trim();

  const baseURL = req.headers.get("x-openai-base-url")?.trim();

  const select: ModelSelect = {
    provider,
    model,
    keyMode: apiKey ? "byok" : "server",
    apiKey: apiKey || undefined,
    baseURL: baseURL || undefined,
  };

  const llm = resolveModel(env, select);
  const prompt = messagesToPrompt(messages);

  const result = await generateText({ model: llm, prompt });

  const id = `chatcmpl_${crypto.randomUUID().replace(/-/g, "")}`;
  const created = Math.floor(Date.now() / 1000);

  return Response.json({
    id,
    object: "chat.completion",
    created,
    model: modelStr,
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: result.text },
        finish_reason: "stop",
      },
    ],
    usage: result.usage,
  });
}
