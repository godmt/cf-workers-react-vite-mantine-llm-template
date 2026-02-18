import { generateText, Output, stepCountIs } from "ai";
import { agentSchema } from "../../shared/agentSchema";
import type { Env } from "../env";
import type { ModelSelect } from "../../shared/apiTypes";
import { resolveModel } from "../llm/registry";
import { demoTools } from "../llm/tools";
import { jsonError, readJson } from "../utils/http";

type Body = ModelSelect & { prompt?: string; enableTools?: boolean };

export async function handleAgent(req: Request, env: Env): Promise<Response> {
  let body: Body;
  try {
    body = await readJson<Body>(req);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : String(e));
  }

  const prompt = (body.prompt ?? "").trim();
  if (!prompt) return jsonError("Missing 'prompt'.");

  const model = resolveModel(env, body);

  const enableTools = body.enableTools !== false;

  const result = await generateText({
    model,
    prompt,
    tools: enableTools ? demoTools : undefined,
    maxSteps: enableTools ? 4 : 1,
    stopWhen: enableTools ? stepCountIs(4) : undefined,

    output: Output.object({
      schema: agentSchema,
      name: "agent_result",
    }),
  });

  return Response.json({
    object: result.output,
    steps: result.steps,
    usage: result.usage,
  });
}
