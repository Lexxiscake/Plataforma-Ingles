# Plataforma de Inglés (English)

Plataforma de aprendizaje de inglés de **A1 a B2 (MCER)**, con el mismo estilo y
tecnología que la plataforma de japonés: módulos de abecedario, vocabulario por
categorías, laboratorio de tiempos verbales (presente → futuro con conjugación
generada), ruta de gramática completa (artículos, preposiciones, condicionales,
pasiva, discurso reportado…), expresiones reales y phrasal verbs, flashcards con
repetición espaciada (SRS), ejercicios, exámenes por nivel, plan diario con quiz,
tips de estudio y gamificación (XP, rachas, logros y misiones diarias).

## Tecnologías

- **Cliente:** React 18 + Vite + TypeScript, React Router, Zustand, Tailwind CSS
  (carga diferida por ruta, fuentes Inter auto-alojadas servidas desde la propia Pi)
- **Servidor:** Node.js + Express + TypeScript, Drizzle ORM, PostgreSQL / PGlite embebida
- **Auth:** JWT de acceso (en memoria) + refresh token en cookie `httpOnly`
- **Audio:** pronunciación con `speechSynthesis` (voz en-US) en tarjetas, ejemplos y gramática

## Requisitos

- Node.js 20 o superior
- npm

## Puesta en marcha (sin Docker)

Por defecto usa **PGlite** (PostgreSQL embebida en `server/data/pgdata`), así que no
necesitas instalar PostgreSQL para desarrollo.

```powershell
Copy-Item .env.example .env
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```

- Cliente: http://localhost:5173
- API: http://localhost:4000 — health check en http://localhost:4000/health

Al arrancar por primera vez, el servidor crea las tablas y siembra el contenido
(294 palabras A1–B2, 103 verbos irregulares, 37 temas de gramática, 38 expresiones,
ejercicios y un examen simulado por nivel). También puedes sembrar con `npm run db:seed`.

## Usuarios de demostración (solo desarrollo)

| Email | Contraseña | Rol |
|---|---|---|
| `demo@english.local` | `demo12345` | estudiante |
| `admin@english.local` | `admin12345` | admin |

⚠️ Son cuentas de desarrollo creadas por el seed (`server/src/database/seed.ts`).

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor + cliente en modo desarrollo |
| `npm run build` | Compila servidor (`tsc`) y cliente (`tsc` + Vite) |
| `npm run db:seed` | Siembra la base de datos |
| `npm run deploy:pi` | Despliega producción en la Raspberry Pi por SSH |

## Producción en Raspberry Pi (Docker)

Una sola imagen (`Dockerfile` raíz, multi-stage): sirve API + cliente compilado
desde un único proceso Node. La base de datos no publica puerto y el contenedor
corre como usuario `node` (no-root).

```powershell
npm run deploy:pi
```

En la Pi el proyecto vive en `~/Plataforma-Ingles` con contenedores `english-*` y
puerto público **4001 por defecto** (el 4000 lo ocupa la plataforma de japonés,
con la que convive en la misma Raspberry: `nihongo-app` + `english-app`, cada una
con su PostgreSQL en red interna). Los niveles CEFR se guardan en la columna `jlpt_level` heredada
del esquema original (detalle interno, sin efecto en la interfaz).

## Estructura

```
client/   React (Vite): módulos Alphabet, Vocabulary, Verbs, Grammar, Idioms, Tips…
server/   API Express + Drizzle: contenido sembrado en src/database/seed-*.ts
docker-compose.yml        Desarrollo (Vite + tsx watch)
docker-compose.prod.yml   Producción Pi (app + db interna, un puerto)
scripts/  Despliegue SSH y fetch de fuentes (fetch-fonts.py)
```

Guardar datos nuevos: edita `server/src/database/seed-vocab-a.ts`,
`seed-vocab-b.ts`, `seed-verbs.ts`, `seed-grammar-a.ts`, `seed-grammar-b.ts` o
`seed-idioms.ts` y vuelve a sembrar en una BD vacía.
