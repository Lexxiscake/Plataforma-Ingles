// Cabeceras de seguridad + rate limiting en memoria (sin dependencias nuevas:
// en la Raspberry Pi una sola instancia basta y no guarda estado entre reinicios).
import { RequestHandler } from "express";
import { env } from "../config/env";

// CSP para respuestas JSON de la API: nada de scripts, frames ni navegación.
const API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
// CSP para el cliente compilado servido por este mismo servidor (mismo origen).
// Fuentes auto-alojadas en /fonts (sin terceros); los estilos inline son atributos
// style={{...}} de React, no <script>.
const CLIENT_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const securityHeaders: RequestHandler = (req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  // COOP solo aplica en orígenes seguros (HTTPS/localhost); en HTTP de LAN el navegador lo ignora.
  if (req.secure) res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  const isApi = req.path.startsWith("/api") || req.path === "/health";
  res.setHeader("Content-Security-Policy", isApi ? API_CSP : CLIENT_CSP);
  // HSTS solo tiene sentido sobre HTTPS (req.secure respeta TRUST_PROXY).
  if (req.secure) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
};

interface RateLimitOptions {
  windowMs: number;
  max: number;
  /** Agrupa intentos: por defecto IP; en login se usa IP+email para no castigar a toda una LAN/NAT. */
  key?: (req: import("express").Request) => string;
  message?: string;
}

export function rateLimit({ windowMs, max, key, message }: RateLimitOptions): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();
  let lastCleanup = Date.now();

  return (req, res, next) => {
    const now = Date.now();
    // Limpieza ocasional para que el mapa no crezca sin límite en la Pi.
    if (now - lastCleanup > windowMs) {
      lastCleanup = now;
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    }

    const id = key ? key(req) : (req.ip ?? req.socket.remoteAddress ?? "unknown");
    let entry = hits.get(id);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(id, entry);
    }
    entry.count += 1;

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - entry.count)));
    res.setHeader("RateLimit-Reset", String(Math.max(0, Math.ceil((entry.resetAt - now) / 1000))));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      return res.status(429).json({
        error: {
          code: "RATE_LIMITED",
          message: message ?? "Demasiados intentos. Espera unos minutos y vuelve a intentarlo.",
        },
      });
    }
    next();
  };
}

// Límites pensados para uso real en LAN: generosos por IP, estrictos contra fuerza bruta.
export const globalRateLimit = rateLimit({ windowMs: 60_000, max: 300 });

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60_000,
  max: 10,
  key: (req) => `${req.ip ?? "?"}:${String(req.body?.email ?? "").toLowerCase()}`,
  message: "Demasiados intentos de inicio de sesión para esta cuenta. Espera 15 minutos.",
});

export const registerRateLimit = rateLimit({
  windowMs: 60 * 60_000,
  max: 10,
  message: "Demasiadas cuentas creadas desde esta red. Inténtalo más tarde.",
});

export const refreshRateLimit = rateLimit({ windowMs: 60_000, max: 60 });
