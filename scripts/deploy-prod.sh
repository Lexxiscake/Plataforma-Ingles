#!/usr/bin/env bash
# Despliegue de producción EN la Raspberry Pi (lo invoca deploy-from-pc.ps1 o a mano).
# Uso:  bash scripts/deploy-prod.sh
# Variables opcionales: APP_PORT (4001 por defecto: el 4000 es de la plataforma de japonés), BIND_ADDRESS (0.0.0.0)
set -euo pipefail

cd "$(dirname "$0")/.."
COMPOSE="docker compose -f docker-compose.prod.yml"
DEV_COMPOSE="docker compose -f docker-compose.yml"

echo "==> Comprobando .env"
if [ ! -f .env ]; then
  echo "    No hay .env: creando uno con secretos aleatorios nuevos…"
  cp .env.example .env
  gen() { openssl rand -hex 32; }
  sed -i "s|^JWT_ACCESS_SECRET=.*|JWT_ACCESS_SECRET=$(gen)|" .env
  sed -i "s|^JWT_REFRESH_SECRET=.*|JWT_REFRESH_SECRET=$(gen)|" .env
  sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(gen)|" .env
  sed -i "s|^NODE_ENV=.*|NODE_ENV=production|" .env
  echo "    .env creado. Revísalo y guárdalo a salvo (contiene los secretos)."
fi

echo "==> Parando el stack de desarrollo (puertos 4000/5173) si estaba arriba…"
$DEV_COMPOSE down --remove-orphans 2>/dev/null || true

echo "==> Compilando imagen de producción (cliente + servidor)…"
$COMPOSE build

echo "==> Levantando producción (app + db, sin puertos de db)…"
$COMPOSE up -d --remove-orphans

echo "==> Esperando a /health…"
PORT="${APP_PORT:-4001}"
for i in $(seq 1 40); do
  if curl -fsS "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
    echo "    OK tras $((i * 3)) s"
    break
  fi
  if [ "$i" = "40" ]; then
    echo "ERROR: la app no responde. Logs:"
    $COMPOSE logs --tail=60 app
    exit 1
  fi
  sleep 3
done

echo "==> Sembrando/actualizando contenido (idempotente: solo ítems nuevos)…"
$COMPOSE exec -T app node dist/database/seed.js || echo "    (el seed falló; revisa los logs del contenedor)"

echo "==> Limpiando imágenes huérfanas de builds anteriores…"
docker image prune -f >/dev/null 2>&1 || true

echo
echo "Despliegue OK → http://192.168.1.79:${PORT}   (API: /api/v1 · Health: /health)"
$COMPOSE ps
