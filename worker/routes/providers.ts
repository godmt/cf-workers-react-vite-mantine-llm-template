import type { Env } from "../env";
import { listProviders } from "../llm/registry";

export async function handleProviders(_req: Request, env: Env): Promise<Response> {
  // This endpoint is intentionally public (no secrets).
  return Response.json(listProviders(env));
}
