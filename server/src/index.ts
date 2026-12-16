import "./config/loadEnv";
import express from "express";
import cors from "cors";
import compression from "compression";
import cookieParser from "cookie-parser";
import fs from "fs";
import path from "path";
import { env } from "./config/env";
import { db, ensureSchema } from "./database/connection";
import { xpRules } from "./database/schema";
import { runSeed } from "./database/seed";
import { errorHandler } from "./middlewares/errorHandler";
import { globalRateLimit, securityHeaders } from "./middlewares/security";
import { authRoutes } from "./routes/authRoutes";
import { contentRoutes } from "./routes/contentRoutes";
import { reviewRoutes } from "./routes/reviewRoutes";
import { exerciseRoutes } from "./routes/exerciseRoutes";
import { examRoutes } from "./routes/examRoutes";
import { gamificationRoutes } from "./routes/gamificationRoutes";
import { dailyPlanRoutes } from "./routes/dailyPlanRoutes";
import { userRoutes } from "./routes/userRoutes";
import { favoriteRoutes, noteRoutes } from "./routes/favoriteRoutes";
import { adminRoutes } from "./routes/adminRoutes";

export const app = express();

app.disable("x-powered-by");
if (env.trustProxy > 0) app.set("trust proxy", env.trustProxy);
app.use(securityHeaders);
app.use(
  cors({
    origin: env.clientOrigins.length === 1 ? env.clientOrigins[0] : env.clientOrigins,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1", globalRateLimit);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1", contentRoutes);
app.use("/api/v1/review", reviewRoutes);
app.use("/api/v1/exercises", exerciseRoutes);
app.use("/api/v1/exams", examRoutes);
app.use("/api/v1/gamification", gamificationRoutes);
app.use("/api/v1/daily-plan", dailyPlanRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/favorites", favoriteRoutes);
app.use("/api/v1/notes", noteRoutes);
app.use("/api/v1/admin", adminRoutes);

// --- Cliente compilado (producción en la Pi: un solo puerto/origen, sin servidor dev) ---
function resolveClientDist(): string | null {
  const candidates = [
    env.clientDistDir,
    // Layout Docker producción: /app/dist/index.js + /app/client-dist
    path.join(__dirname, "../client-dist"),
    // Layout del repo: server/dist/index.js + client/dist
    path.join(__dirname, "../../client/dist"),
    // Layout tsx en desarrollo: server/src/index.ts -> ../../client/dist vía server/../client/dist
    path.join(__dirname, "../client/dist"),
  ].filter(Boolean) as string[];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html"))) return dir;
  }
  return null;
}

const clientDist = env.serveClient || env.isProduction ? resolveClientDist() : null;
if (clientDist) {
  app.use(
    express.static(clientDist, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        } else if (filePath.endsWith("fonts.css")) {
          res.setHeader("Cache-Control", "public, max-age=3600");
        } else if (filePath.includes(`${path.sep}assets${path.sep}`) || filePath.endsWith(".woff2")) {
          // JS/CSS con hash y fuentes con sufijo de contenido: cache inmutable.
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );
  // Fallback SPA (rutas del cliente), nunca para /api ni /health.
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path === "/health") return next();
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(clientDist, "index.html"));
  });
  console.log(`Sirviendo cliente compilado desde ${clientDist}`);
}

// 404 JSON uniforme para cualquier /api desconocida.
app.use((req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: `Ruta no encontrada: ${req.method} ${req.path}` },
  });
});

app.use(errorHandler);

async function bootstrap() {
  await ensureSchema();
  const rules = await db.select().from(xpRules).limit(1);
  if (rules.length === 0) {
    await runSeed();
  }

  app.listen(env.port, "0.0.0.0", () => {
    console.log(`English API escuchando en http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error("Error iniciando el servidor:", err);
  process.exit(1);
});
