import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The Streamlit app keeps 8501; the new frontend uses 5180 during migration.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true,
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
});
