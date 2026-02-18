import type { Env } from "./env";

export type Handler = (req: Request, env: Env, ctx: ExecutionContext) => Promise<Response> | Response;

type Route = {
  method: string;
  path: string;
  handler: Handler;
};

export function createRouter(routes: Route[]) {
  const map = new Map<string, Handler>();
  for (const r of routes) map.set(`${r.method.toUpperCase()} ${r.path}`, r.handler);

  return {
    async handle(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
      const url = new URL(req.url);
      const key = `${req.method.toUpperCase()} ${url.pathname}`;

      // Basic OPTIONS responder for dev convenience.
      if (req.method.toUpperCase() === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET,POST,OPTIONS",
            "access-control-allow-headers": "content-type,authorization,x-openai-base-url,x-llm-base-url",
          },
        });
      }

      const handler = map.get(key);
      if (!handler) return new Response("Not found", { status: 404 });

      return await handler(req, env, ctx);
    },
  };
}
