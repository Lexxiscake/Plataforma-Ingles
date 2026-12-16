import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";

// Aplica el tema guardado ANTES del primer render, para evitar flash de tema
// incorrecto. Persiste independientemente de login/logout — es preferencia de
// navegador (localStorage), no de cuenta, según UX_SPECS_PART3.md §18
// ("modo oscuro... respeta prefers-color-scheme... sin forzar sobre preferencia
// del sistema"). Si no hay preferencia guardada, usa la del sistema operativo.
const savedTheme = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initialTheme = savedTheme ?? (systemPrefersDark ? "dark" : "light");
document.documentElement.setAttribute("data-theme", initialTheme);

// PWA: service worker solo en producción (en desarrollo causaría cachés rancios).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
