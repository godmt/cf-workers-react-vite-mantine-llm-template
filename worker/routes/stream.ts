import { streamText } from "ai";
import type { Env } from "../env";
import type { ModelSelect } from "../../shared/apiTypes";
import { resolveModel } from "../llm/registry";
import { jsonError, readJson } from "../utils/http";

type Body = ModelSelect & { prompt?: string };

export async function handleStream(req: Request, env: Env): Promise<Response> {
  let body: Body;
  try {
    body = await readJson<Body>(req);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : String(e));
  }

  const prompt = (body.prompt ?? "").trim();
  if (!prompt) return jsonError("Missing 'prompt'.");

  const model = resolveModel(env, body);

  const result = await streamText({
    model,
    prompt,
  });

  // Simple text stream response (not SSE)
  return result.toTextStreamResponse();
}
