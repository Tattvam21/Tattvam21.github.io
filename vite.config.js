import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "127.0.0.1", port: 4173, strictPort: true },
  build: { rolldownOptions: { input: ["index.html", "finance/index.html", "internship/index.html", "rainfall/index.html", "persona/index.html", "legal/index.html", "retail/index.html"] } },
});
