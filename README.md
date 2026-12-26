# ebooks-app

Plataforma web para comprar y alquilar ebooks EPUB y leerlos en el navegador. Proyecto ficticio de aprendizaje y portafolio.

## Requisitos

- Node.js 24 LTS (ver `.nvmrc`). Con `nvm-windows`: `nvm install 24` y `nvm use 24`.
- Git.

## Instalación

Son dos proyectos independientes, cada uno con su `package.json`.

```bash
cd backend
npm ci
cp .env.example .env

cd ../frontend
npm ci
```

El backend no inicia si falta una variable de entorno; el error la nombra.

| Variable (`backend/.env`) | Ejemplo                 | Uso                       |
| ------------------------- | ----------------------- | ------------------------- |
| `NODE_ENV`                | `development`           | Entorno                   |
| `PORT`                    | `3000`                  | Puerto del API            |
| `FRONTEND_URL`            | `http://localhost:5173` | Origen permitido por CORS |

## Ejecución local

En dos terminales:

```bash
cd backend && npm run dev
```

```bash
cd frontend && npm run dev
```

| Qué                          | URL                                |
| ---------------------------- | ---------------------------------- |
| Frontend                     | http://localhost:5173              |
| API                          | http://localhost:3000/health       |
| API a través del proxy       | http://localhost:5173/api/health   |
| Documentación del API        | http://localhost:3000/docs/        |

El frontend llama siempre a `/api/...`; en local, Vite lo redirige al puerto 3000. Si cambias `PORT`, actualiza el proxy en `frontend/vite.config.ts`.

## Comandos

Disponibles en `backend/` y `frontend/`:

| Comando              | Qué hace                              |
| -------------------- | ------------------------------------- |
| `npm run dev`        | Servidor de desarrollo                |
| `npm run build`      | Compila en `dist/`                    |
| `npm run lint`       | ESLint                                |
| `npm run typecheck`  | Revisión de tipos                     |
| `npm test`           | Pruebas con cobertura (mínimo 80%)    |
| `npm run test:watch` | Pruebas en modo observación           |

Además: `npm start` en `backend/` arranca la versión compilada y `npm run preview` en `frontend/` la sirve.

Para correr un solo archivo de pruebas, desactiva la cobertura para que el umbral no lo haga fallar:

```bash
npx vitest run <archivo> --coverage.enabled=false
```

## Integración continua

- `ci.yml`: auditoría, lint, typecheck, pruebas y build de cada proyecto en cada push y pull request.
- `codeql.yml`: análisis de seguridad en `main`, en pull requests y cada semana.
- `dependabot.yml`: actualizaciones semanales de dependencias.

## Documentación

- [Requerimientos](docs/Requerimientos%20v2.md)
- [Guía de configuración](docs/Guia%20de%20configuracion%20del%20proyecto.md)
- [Historias de usuario por MVP](docs/MVPs/)
