import type { Env } from "../env";
import type { LanguageModelV1 } from "ai";
import { createAiGateway } from "ai-gateway-provider";

/**
 * Cloudflare AI Gateway wrapper (why named: it routes requests through AI Gateway for observability/control).
 * If not configured, returns the original model.
 */
export function withCloudflareAiGateway(env: Env, model: LanguageModelV1, enabled?: boolean): LanguageModelV1 {
  if (!enabled) return model;
  if (!env.AIGATEWAY_NAME || !env.AIGATEWAY_ACCOUNT_ID || !env.AIGATEWAY_API_TOKEN) return model;

  const gateway = createAiGateway({
    accountId: env.AIGATEWAY_ACCOUNT_ID,
    gateway: env.AIGATEWAY_NAME,
    apiKey: env.AIGATEWAY_API_TOKEN,
  });

  return gateway(model);
}
