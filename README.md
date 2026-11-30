# EcoRuta-Temuco API

API REST de EcoRuta-Temuco (HU-23, HU-27) en Express + TypeScript, separada del frontend para desplegarla en Vercel.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| GET | `/api/v1/rutas` | Rutas publicadas (filtros: `comuna`, etc.) |
| GET | `/api/v1/rutas/:id` | Detalle de una ruta |
| POST | `/api/v1/rutas` | Propuesta de ruta (queda `Pendiente`) |
| POST | `/api/v1/inscripciones` | Inscripción a una ruta |
| GET | `/api/v1/inscripciones` | 403: listado privado (RN-08) |

También responden los alias sin versión (`/api/rutas`, `/api/inscripciones`).

## Desarrollo local

```bash
npm install
npm run build
npm start          # http://localhost:3001
npm test           # build + pruebas de endpoints
```

## Despliegue en Vercel

Vercel detecta Express solo (`src/server.ts` exporta `app` por defecto). No hace falta configurar comando de build ni carpeta de salida: se importa el repo en Vercel y cada push a `main` se despliega automáticamente.

Variables de entorno opcionales:

| Variable | Uso |
|---|---|
| `CORS_ORIGINS` | Orígenes extra permitidos, separados por coma (p. ej. la URL del front). |
| `DATA_DIR` | Carpeta de datos. Por defecto `./data` en local y `/tmp/ecoruta-data` en Vercel. |

## Limitación de almacenamiento

Los datos viven en archivos JSON. En Vercel el disco es de solo lectura salvo `/tmp`, así que la API copia `data/*.json` a `/tmp` y escribe ahí. Eso **no es persistente**: las inscripciones y rutas propuestas se pierden cuando Vercel recicla la instancia o se hace un nuevo deploy. Para guardar datos de verdad hay que migrar a una base de datos (por ejemplo, Postgres o Redis desde el Marketplace de Vercel).
