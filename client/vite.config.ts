import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
    sourcemap: false,
    // React/router en un chunk estable: al desplegar un cambio de página, el navegador
    // (y la Pi) no re-descarga todo el framework. Las páginas ya van separadas con lazy().
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    // Mismo origen en desarrollo: la app llama a /api/v1 y Vite lo reenvía al API.
    // Así funciona también abriendo http://IP-de-la-Pi:5173 desde un móvil (sin localhost cableado).
    proxy: {
      "/api": "http://localhost:4000",
      "/health": "http://localhost:4000",
    },
  },
});
