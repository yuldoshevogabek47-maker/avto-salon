import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // /api so'rovlari backend serverga (4000-port) yo'naltiriladi.
    // Shu sababli React bazaga bevosita ulanmaydi va CORS muammosi bo'lmaydi.
    proxy: { "/api": "http://localhost:4000" },
  },
});
