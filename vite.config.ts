import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

// Cloudflare's Vite plugin reads wrangler.jsonc / wrangler.toml in project root.
export default defineConfig({
  plugins: [react(), cloudflare()],
});
