/**
 * Redaction helpers (why named: prevents accidental "red" (danger) logs of secrets)
 */
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

const SENSITIVE_KEYS = new Set([
  "authorization",
  "proxy-authorization",
  "x-api-key",
  "apiKey",
  "apikey",
  "openai_api_key",
  "anthropic_api_key",
  "google_generative_ai_api_key",
]);

const HEAVY_KEYS = new Set([
  "prompt",
  "messages",
  "input",
  "system",
  "content",
]);

function isPlainObject(x: any): x is Record<string, any> {
  return x && typeof x === "object" && !Array.isArray(x) && (x.constructor === Object || x.constructor == null);
}

export function redactString(s: string): string {
  // Bearer token
  s = s.replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]");
  // OpenAI-ish keys (best effort)
  s = s.replace(/\bsk-[A-Za-z0-9_\-]{10,}\b/g, "sk-[REDACTED]");
  // Anthropic-ish keys
  s = s.replace(/\bsk-ant-[A-Za-z0-9_\-]{10,}\b/g, "sk-ant-[REDACTED]");
  // Google keys vary; avoid over-matching. Only redact obvious long tokens after "key="
  s = s.replace(/(key=)([^&\s]{16,})/gi, "$1[REDACTED]");
  return s;
}

function redactValue(key: string, value: any): any {
  if (value == null) return value;

  if (typeof value === "string") {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) return "[REDACTED]";
    if (HEAVY_KEYS.has(key.toLowerCase())) {
      // avoid dumping prompts/messages into logs
      return "[REDACTED_CONTENT]";
    }
    return redactString(value);
  }

  if (typeof value === "number" || typeof value === "boolean") return value;

  if (Array.isArray(value)) {
    // If key itself is heavy, redact whole array
    if (HEAVY_KEYS.has(key.toLowerCase())) return "[REDACTED_CONTENT]";
    return value.map((v) => redactValue(key, v));
  }

  if (isPlainObject(value)) return redactObject(value);

  // Errors, classes, etc: keep as-is (console will stringify)
  return value;
}

export function redactObject(obj: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = redactValue(k, v);
  }
  return out;
}

export function sanitizeLogArg(arg: any): any {
  if (arg == null) return arg;

  if (typeof arg === "string") return redactString(arg);

  if (arg instanceof Error) {
    // sanitize message, keep stack for debugging
    const msg = redactString(arg.message ?? "");
    const e = new Error(msg);
    (e as any).name = arg.name;
    (e as any).stack = arg.stack;
    return e;
  }

  if (Array.isArray(arg)) return arg.map(sanitizeLogArg);

  if (isPlainObject(arg)) return redactObject(arg);

  return arg;
}
