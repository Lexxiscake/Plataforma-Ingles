# Imagen única de producción para la Raspberry Pi:
# compila cliente (Vite) y servidor (tsc) y sirve ambos desde un solo proceso Node.
# Sin `tsx watch` ni servidor de desarrollo: arranca en ~1 s y usa mucha menos RAM/SD.
FROM node:20-alpine AS client-build
WORKDIR /build/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:20-alpine AS server-build
WORKDIR /build/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
RUN npm run build && npm prune --omit=dev

FROM node:20-alpine AS runtime
ENV NODE_ENV=production \
    SERVE_CLIENT=true \
    CLIENT_DIST_DIR=/app/client-dist \
    PORT=4000
WORKDIR /app
COPY --from=server-build /build/server/node_modules ./node_modules
COPY --from=server-build /build/server/dist ./dist
COPY --from=server-build /build/server/package.json ./package.json
COPY --from=client-build /build/client/dist ./client-dist
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/health || exit 1
CMD ["node", "dist/index.js"]
