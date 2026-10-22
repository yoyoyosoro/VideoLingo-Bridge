import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The Streamlit app keeps 8501; the new frontend uses 5180 during migration.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true,
    watch: {
      // Tools that save atomically (write `<file>.<pid>.<rand>.tmpdir/<file>.tmp`, then
      // rename) can hand chokidar a locked handle on Windows and crash the dev server
      // with EBUSY. Those files are never real sources, so skip them.
      ignored: ["**/.*.tmpdir/**", "**/*.tmp", "**/.git/**"],
    },
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
});
