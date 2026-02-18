import { handleAgent } from "./routes/agent";
import { handleOpenAIChatCompletions } from "./routes/openaiChatCompletions";
import { handleProviders } from "./routes/providers";
import { handleStream } from "./routes/stream";
import { handleStructured } from "./routes/structured";
import { createRouter } from "./router";
import type { Env } from "./env";
import { installSafeConsole } from "./utils/safeConsole";

installSafeConsole();

const router = createRouter<Env>();

router.get("/api/providers", (req, env) => handleProviders(req, env));

router.post("/api/structured", (req, env) => handleStructured(req, env));
router.post("/api/stream", (req, env) => handleStream(req, env));
router.post("/api/agent", (req, env) => handleAgent(req, env));

// Minimal OpenAI-compatible endpoint (Chat Completions)
router.post("/api/openai/v1/chat/completions", (req, env) => handleOpenAIChatCompletions(req, env));

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) => router.fetch(req, env, ctx),
};
