// Carga y valida variables de entorno requeridas.
// Falla rápido al arrancar si falta alguna — ver ARCHITECTURE.md §1 (fail fast).
import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta variable de entorno requerida: ${name}`);
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";

const PLACEHOLDER_RE = /cambiar|change[_-]?me|dev_|example|placeholder|xxxx/i;

function secret(name: string): string {
  const value = required(name);
  if (isProduction) {
    if (value.length < 32) {
      throw new Error(`${name} debe tener al menos 32 caracteres en producción.`);
    }
    if (PLACEHOLDER_RE.test(value)) {
      throw new Error(`${name} sigue teniendo el valor de ejemplo/cambiar_en_produccion. Genera un secreto real.`);
    }
  }
  return value;
}

// CLIENT_URL admite una lista separada por comas (p. ej. mismo origen en LAN + dominio).
const clientOrigins = (process.env.CLIENT_URL ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtAccessSecret: secret("JWT_ACCESS_SECRET"),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? "15m",
  jwtRefreshSecret: secret("JWT_REFRESH_SECRET"),
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? "30d",
  clientUrl: clientOrigins[0] ?? "http://localhost:5173",
  clientOrigins,
  // Número de proxies de confianza delante (Caddy/nginx = 1). 0 = acceso directo.
  trustProxy: Number(process.env.TRUST_PROXY ?? 0),
  // true: el servidor sirve el cliente compilado (build de producción, un solo origen).
  serveClient: process.env.SERVE_CLIENT === "true",
  clientDistDir: process.env.CLIENT_DIST_DIR || undefined,
};
