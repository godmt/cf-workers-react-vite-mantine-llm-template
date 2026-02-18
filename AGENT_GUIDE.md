# AGENT_GUIDE.md (LLM / AI agent reference)

This file is for an AI coding agent. The human goal is: **do not re-explain this stack every time**.
Use this as the “single source of truth” for project structure, decisions, and conventions.

---

## Project purpose

A minimal, BYOK-first boilerplate to build SPA apps that use LLMs:

- **Frontend**: React + Vite + Mantine (consistent UI, fast iteration)
- **Backend**: Cloudflare Workers (API + SPA static assets in one deployment)
- **LLM SDK**: Vercel AI SDK (“ai” package)
- **Structured Output**: Zod schema enforced via `generateObject`

Primary mode:
- **BYOK (Bring Your Own Key: users provide their own API key; why named: the “key” originates from the user, not the app)**

Secondary mode:
- **Server secret mode (server-managed key: key stored in Worker secrets; why named: secrets live on the server side)**

“OpenAI-compatible endpoint” is included only as a small bonus. Do not expand it unless explicitly asked.

---

## Glossary (first-use definitions + why named)

- **SPA (Single Page Application: one HTML entry, client-side routing; why named: the app behaves like one “page” even when routes change)**
- **Worker (Cloudflare Worker: edge runtime script; why named: runs as a small “worker” at the edge)**
- **BYOK (Bring Your Own Key: end-user supplies API key; why named: the key is “brought” by the user)**
- **Structured Output (schema-locked JSON output; why named: output is constrained to a “structure”)**
- **Tool calling (model invokes functions/tools; why named: the model calls “tools” instead of only generating text)**
- **Streaming (incremental token delivery; why named: content arrives like a “stream” instead of one blob)**

---

## What runs where (important)

### Browser (React)
- Holds **UI state** and (in BYOK mode) stores API keys in `localStorage`.
- Sends requests to Worker endpoints under `/api/*`.
- Must NEVER contain permanent server secrets.

### Worker (Cloudflare)
- Owns all LLM calls.
- Receives BYOK keys (per request) or uses server secrets.
- Returns structured JSON, streaming text, or tool-call results.

---

## Endpoints (contract)

- `GET /api/health`  
  Basic health check.

- `GET /api/providers`  
  Returns provider registry for UI (so providers can be added without frontend edits).

- `POST /api/structured`  
  Zod Structured Output demo. Returns:
  ```json
  { "object": { ...schema }, "usage": { ... } }
  ```

- `POST /api/stream`  
  Streaming text response (plain text stream). UI uses incremental rendering.

- `POST /api/agent`  
  Tool calling demo (safe toy tools only).

- `POST /api/openai/v1/chat/completions`  
  Minimal “OpenAI-compatible (Chat Completions)” endpoint. Bonus only.

---

## File layout (where to edit)

### Frontend
- `src/App.tsx`  
  Mantine UI, tabs, settings, API calls. Keep it clean; avoid mixing provider logic here.

- `src/lib/api.ts`  
  Typed client for `/api/*` endpoints. Prefer keeping fetch logic here.

- `src/lib/storage.ts`  
  LocalStorage helpers (BYOK key persistence etc.).

- `src/lib/providers.ts`  
  Only UI-facing provider metadata (labels, input hints). Note: UI may also read `/api/providers`.

### Shared
- `shared/demoSchema.ts`  
  Zod schema for structured output demo. Safe place to change shape.

### Worker
- `worker/index.ts`  
  Minimal router entry. Delegates to route handlers. Keep small.

- `worker/router.ts` (if present)  
  Micro-router utilities. Do not add heavy frameworks.

- `worker/routes/*`  
  One file per endpoint. Each route should:
  - parse/validate input
  - choose provider + model (via registry)
  - call AI SDK
  - return response

- `worker/llm/registry.ts`  
  Provider registry (plugin loader). This is where “add provider = 1 file” is implemented.

- `worker/llm/plugins/*.ts`  
  Provider plugins. Each plugin exposes:
  - id, label
  - how to create a model from (env + request + optional baseURL)
  - optional capability flags

- `worker/llm/tools.ts`  
  Tool definitions for tool calling demo. Keep tools deterministic and safe.

---

## Provider model selection rules (must follow)

1) **All provider-specific logic lives in Worker plugins**.
2) Frontend only selects:
   - provider id
   - model string
   - key mode (BYOK/server)
   - optional baseURL (for OpenAI-compatible/Ollama)
3) Adding a provider should be:
   - add `worker/llm/plugins/<provider>.ts`
   - register in `worker/llm/registry.ts` (or auto-discovered if implemented)
   - (optional) add UI label hints, but UI should work even without it via `/api/providers`.

---

## BYOK rules (security + ergonomics)

- BYOK keys are stored in browser LocalStorage for convenience.
- Keys are forwarded to the Worker per request and used only to call the provider.
- The Worker must:
  - NOT log keys
  - NOT echo keys back
  - Avoid including keys in errors
- UI should:
  - show clear warning text in BYOK mode
  - allow switching to server secret mode easily

This repo is a boilerplate. For a real product:
- consider token-broker patterns, per-user encryption, or provider-side key storage
- rate limit endpoints
- audit logging redaction

---

## Local development (Windows 11 / PowerShell)

- Install dependencies:
  ```powershell
  npm install
  ```

- Optional (server secret mode):
  ```powershell
  Copy-Item .dev.vars.example .dev.vars
  # edit .dev.vars
  ```

- Run:
  ```powershell
  npm run dev
  ```

---

## Deployment (Cloudflare)

- Login:
  ```powershell
  npx wrangler login
  ```

- Set server secrets (optional):
  ```powershell
  npx wrangler secret put GOOGLE_GENERATIVE_AI_API_KEY
  npx wrangler secret put OPENAI_API_KEY
  npx wrangler secret put ANTHROPIC_API_KEY
  ```

- Deploy:
  ```powershell
  npm run deploy
  ```

---

## Coding rules for AI agents (style constraints)

- Prefer **small files with single responsibility**.
- Do not increase visible complexity in core files:
  - keep `worker/index.ts` tiny
  - keep routes thin
  - keep provider details in plugins
- Avoid introducing new runtime dependencies unless necessary.
- Any new endpoint must:
  - have a single route file
  - include input validation (minimal, explicit)
  - include clear error messages without leaking secrets
- Keep Mantine UI consistent:
  - reuse Mantine layout components
  - no raw CSS unless unavoidable
- Don’t expand the OpenAI-compatible endpoint beyond “minimal bonus” unless asked.

---

## Common extension recipes

### Add a new provider (target: 1 file)
1) Create `worker/llm/plugins/<id>.ts`.
2) Export plugin with `createModel(...)`.
3) Ensure `/api/providers` exposes it.
4) UI should immediately show it (or at least accept the id).

### Add a new tool
1) Add to `worker/llm/tools.ts`.
2) Update `/api/agent` route to include it.
3) Keep tool safe/deterministic.

### Add streaming to structured output
Prefer keeping `/api/structured` as “non-streamed, schema-locked”.
If streaming structured output is required, implement a separate endpoint and keep the contract explicit.

---

## When you are unsure

- Use this file as the baseline truth.
- If you need a product-level security posture, ask for explicit requirements before making changes.
- Otherwise, optimize for: **simple, beautiful, reusable boilerplate**.


---

## Logging safety (must keep)

- The Worker installs a **safe console** that redacts:
  - API keys / Authorization headers
  - full prompts / messages
- Files:
  - `worker/utils/safeConsole.ts`
  - `worker/utils/redact.ts`

Rule: you may still use `console.*`, but never intentionally log request bodies or secrets.


---

## Local LLM providers (Ollama / LM Studio)

Important: a **deployed** Cloudflare Worker cannot access a user's `localhost`.
- Ollama/LM Studio providers are primarily for **local development** (Worker runs on the same machine).
- If you need a hosted page to use a local model, you must either:
  - call the local server directly from the browser (CORS + mixed-content caveats), or
  - expose the local server via an HTTPS tunnel (e.g., Cloudflare Tunnel / ngrok) and use that as baseURL.
