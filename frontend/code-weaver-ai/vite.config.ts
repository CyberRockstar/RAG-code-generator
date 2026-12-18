
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      proxy: {
        "/api": { target: "http://127.0.0.1:7860", changeOrigin: true },
        "/code": { target: "http://127.0.0.1:7860", changeOrigin: true },
        "/code-history": { target: "http://127.0.0.1:7860", changeOrigin: true },
        "/delegate": { target: "http://127.0.0.1:7860", changeOrigin: true },
        "/history": { target: "http://127.0.0.1:7860", changeOrigin: true },
      },
    },
  },
});


