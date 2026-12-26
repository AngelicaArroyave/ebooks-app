# SPEC HU-0.1 — Configuración inicial del proyecto

> **Estado:** Implementado
> **HU:** HU-0.1 (tareas técnicas de MVP 1 - Catálogo; número asignado en este spec)
> **Depende de:** ninguna
> **Fecha:** 2026-12-23
> **Objetivo:** Dejar `backend/` y `frontend/` con scaffold, calidad de código, Swagger y CI funcionando antes de la primera HU.

## Referencias

- Tareas técnicas: `docs/MVPs/MVP 1 - Catalogo.md`.
- `docs/Guia de configuracion del proyecto.md`: secciones 2, 4.1 a 4.7, 5.1 a 5.4 y 7.3.
- `backend/CLAUDE.md` y `frontend/CLAUDE.md`.
- `docs/Huecos y decisiones pendientes.md`: ningún punto pendiente afecta este spec.

## Prerrequisitos (los hace la persona)

1. Integrar la rama `config` en `main`. Hoy `main` no tiene los documentos, skills ni diseños.
2. Instalar Node 24 LTS. La máquina tiene 22.17.0.
3. Copiar `backend/.env.example` a `backend/.env` cuando exista (paso 2 del plan).

## Alcance

**Entra:**

- Scaffold y carpetas de `backend/` y `frontend/`.
- TypeScript estricto, ESLint y Prettier en ambos.
- Backend base: validación de entorno, logger, manejo central de errores, middleware `validate`, `GET /health` y Swagger en `/docs`.
- Frontend base: Vite, React, Tailwind 4, router, TanStack Query y proxy `/api`.
- Vitest con cobertura y umbral de 80% en ambos.
- GitHub Actions: `ci.yml` y `codeql.yml`; además `dependabot.yml`.
- Ajustes de `.gitignore` y `README.md`.

**No entra:**

- Base de datos: Prisma, Neon, esquema, migraciones y seed.
- Supabase Storage, Resend y Sentry.
- Autenticación y roles (HU-1.1).
- Design system, tokens y `components/ui/` con contenido (HU-1.0).
- `lib/api.ts`, `lib/format.ts` y el mensaje "el servidor está despertando" (primera HU que consuma el API).
- Despliegue: Vercel, Render y `vercel.json`.
- `daily-job.yml` (MVP 2).

## Modelo de datos

Este spec no introduce tablas ni instala Prisma.

## API y pantallas

| Método | Ruta      | Rol     | Descripción                    |
| ------ | --------- | ------- | ------------------------------ |
| GET    | `/health` | público | Responde `{ "ok": true }`.     |
| GET    | `/docs`   | público | Swagger UI; documenta `/health`. |

Frontend: una sola página provisional en `/`, con texto en español. No tiene diseño aprobado porque se reemplaza en HU-1.5.

## Plan de implementación

1. **Raíz.** Crear `.nvmrc` con `24`. Agregar `backend/generated/` a `.gitignore`.
2. **Backend: proyecto.** Crear `package.json` (`"type": "module"`, `engines.node` 24, scripts de la guía 4.3 sin los `db:*`), `tsconfig.json`, `eslint.config.js`, `.prettierrc` y `.env.example`. El `tsconfig.json` incluye solo `src` y `tests`.
3. **Backend: estructura.** Crear las carpetas de la guía 4.5 (sin `prisma/`), con `.gitkeep` en las vacías.
4. **Backend: base.** Crear `src/config/env.ts`, `src/lib/logger.ts`, `src/errors/AppError.ts`, `src/middlewares/errorHandler.ts`, `src/middlewares/validate.ts`, `src/app.ts` (con `GET /health`) y `src/server.ts`.
5. **Backend: pruebas.** Crear `vitest.config.ts` con cobertura y umbral. Probar `env`, `errorHandler` y `validate`. Probar `/health` con Supertest en `tests/`.
6. **Backend: Swagger.** Crear `src/docs/openapi.ts`, montar `/docs` en `app.ts` y agregar su prueba.
7. **Frontend: proyecto.** Generar con la plantilla `react-ts` de Vite. Quitar el contenido de ejemplo. Activar `strict`. Usar ESLint (si la plantilla trae otro linter, reemplazarlo). Configurar Prettier con `prettier-plugin-tailwindcss` y los scripts `typecheck` y `test`.
8. **Frontend: base.** Configurar Tailwind 4, el proxy `/api` (guía 5.2) y el alias `@`. Crear las carpetas de la guía 5.4 con `.gitkeep`, `app/router.tsx`, `app/providers.tsx` (solo `QueryClientProvider`) y la página provisional.
9. **Frontend: pruebas.** Configurar Vitest como indica el skill `frontend-unit-tests` y probar la página provisional y el router.
10. **CI.** Crear `.github/workflows/ci.yml` con un job por carpeta: `npm ci`, `npm audit --audit-level=high`, lint, typecheck, pruebas con cobertura y build. Node desde `.nvmrc`. Corre en cada push y pull request.
11. **Seguridad.** Crear `.github/workflows/codeql.yml` (`javascript-typescript`; push a `main`, pull requests y semanal) y `.github/dependabot.yml` (semanal; npm en `/backend` y `/frontend`, `github-actions` en `/`; agrupa menores y parches).
12. **README.** Documentar requisitos, instalación, comandos y URL locales.

## Criterios de aceptación

El MVP 1 no define escenarios Gherkin para estas tareas.

- [x] `npm ci` termina sin errores en `backend/` y en `frontend/`.
- [x] `lint`, `typecheck`, `test` y `build` pasan en ambas carpetas.
- [x] La cobertura es ≥ 80% en líneas, funciones, ramas y sentencias en ambas.
- [x] `vitest` falla si la cobertura baja del umbral (`coverage.thresholds`).
- [x] `npm run dev` y `npm start` (tras `build`) en `backend/` responden 200 con `{ "ok": true }` en `GET /health`.
- [x] `GET /docs/` muestra Swagger UI con `/health` documentado.
- [x] Si falta una variable de entorno, el backend no inicia y nombra la variable.
- [x] Con ambos servidores activos, `http://localhost:5173/api/health` responde `{ "ok": true }`.
- [x] La página provisional se ve a 360 px sin desplazamiento horizontal.
- [ ] `ci.yml` y `codeql.yml` pasan en GitHub (se verifica cuando la persona sube la rama).
- [x] No hay archivos `.env` ni secretos sin ignorar.

## Dependencias a instalar

Se instala solo lo que este spec usa. El resto de la guía se agrega en la HU que lo necesite.

| Carpeta  | Ejecución | Desarrollo |
| -------- | --------- | ---------- |
| backend  | `express`, `cors`, `helmet`, `zod`, `dotenv`, `pino`, `pino-http`, `swagger-ui-express` | `typescript`, `tsx`, `tsup`, `vitest`, `@vitest/coverage-v8`, `supertest`, `@types/node`, `@types/express`, `@types/cors`, `@types/supertest`, `@types/swagger-ui-express`, `eslint`, `@eslint/js`, `typescript-eslint`, `prettier` |
| frontend | `react`, `react-dom`, `react-router`, `@tanstack/react-query` | Las de la plantilla de Vite, `tailwindcss`, `@tailwindcss/vite`, `prettier`, `prettier-plugin-tailwindcss`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` |

No están en la guía y la persona las aprobó: `@vitest/coverage-v8`, y en el frontend `vitest`, `jsdom` y los tres paquetes de Testing Library.

## Integraciones y credenciales

No requiere servicios externos ni secretos. `backend/.env.example` lleva solo estas variables:

- `NODE_ENV=development`
- `PORT=3000`
- `FRONTEND_URL=http://localhost:5173` (origen permitido por CORS)

Las pruebas definen estos valores en `vitest.config.ts`, así el CI no necesita `.env`.

## Decisiones

- **Sí:** nombre `HU-0.1`. Respeta la convención de ramas sin chocar con HU-1.0.
- **Sí:** integrar `config` en `main` antes de implementar. La rama de la HU sale de `main`.
- **Sí:** Node 24 LTS, como pide la guía.
- **Sí:** cobertura desde el primer día, con las dependencias aprobadas.
- **No:** Prisma, ni siquiera sin conexión. La persona pidió dejar la base de datos para más adelante.
- **No:** despliegue. Quedan pendientes los pasos 3 y 4 de la sección 10 de la guía y la definición de terminado "en el entorno desplegado" del MVP 1.
- **No:** validar en `env.ts` variables de servicios que aún no se usan. Impedirían arrancar.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| `npm audit` falla por una vulnerabilidad transitiva | Actualizar el paquete; si no hay arreglo, avisar a la persona antes de relajar el paso. |
| La plantilla actual de Vite difiere de la guía | Ajustar en el paso 7 y reportar la diferencia. |

## Lo que **no** entra en este spec

- Base de datos, almacenamiento, correo y monitoreo.
- Autenticación y design system.
- Despliegue y tarea diaria.
