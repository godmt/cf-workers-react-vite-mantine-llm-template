import { sanitizeLogArg } from "./redact";

/**
 * installSafeConsole (why named: installs a "safe" console that redacts secrets)
 *
 * Goal: keep code readable (still use console.*), but never leak:
 * - API keys / Authorization headers
 * - full prompts / messages
 */
export function installSafeConsole() {
  const g: any = globalThis as any;
  if (g.__SAFE_CONSOLE_INSTALLED__) return;
  g.__SAFE_CONSOLE_INSTALLED__ = true;

  const raw = {
    log: console.log.bind(console),
    info: console.info.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console),
    debug: console.debug.bind(console),
  };

  function wrap(fn: (...args: any[]) => void) {
    return (...args: any[]) => {
      try {
        fn(...args.map(sanitizeLogArg));
      } catch {
        // If sanitization fails, fall back to no-arg to avoid accidental leaks.
        fn("[log redaction failed]");
      }
    };
  }

  console.log = wrap(raw.log);
  console.info = wrap(raw.info);
  console.warn = wrap(raw.warn);
  console.error = wrap(raw.error);
  console.debug = wrap(raw.debug);
}
