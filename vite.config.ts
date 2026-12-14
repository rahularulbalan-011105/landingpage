// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Force-on the Nitro production build and hard-pin Vercel as the deploy target.
  // (Auto mode only builds the server inside Lovable's sandbox; this enables it for self-hosting.)
  nitro: { preset: "vercel" },
  // Dev server only: let ngrok tunnels reach `npm run dev` for sharing a preview.
  // The leading dot allows any *.ngrok-free.dev address. No effect on builds.
  vite: { server: { allowedHosts: [".ngrok-free.dev"] } },
});
