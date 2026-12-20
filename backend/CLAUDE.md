# CLAUDE.md (backend)

API REST de la plataforma. Complementa el `CLAUDE.md` de la raíz; lo que no se repite aquí se hereda de él.

## Stack

Node.js 24 LTS, Express 5, TypeScript estricto, Prisma 7 (con `@prisma/adapter-pg`), Zod 4, PostgreSQL en Neon, Supabase Storage, Resend, pdfkit, Swagger UI, Sentry, Vitest y Supertest. El proyecto es ESM (`"type": "module"`).

No uses Prisma 8: sigue en release candidate.

## Comandos

```bash
npm run dev          # servidor con recarga (tsx watch)
npm run build        # tsup -> dist/
npm start            # node dist/server.js
npm run typecheck    # tsc (solo revisa tipos)
npm run lint
npm test             # vitest run
npm run db:migrate -- --name <nombre>   # migración en desarrollo
npm run db:deploy    # aplicar migraciones (producción)
npm run db:generate  # regenerar el cliente Prisma
npm run db:seed
```

Antes de cerrar una HU deben pasar `lint`, `typecheck` y `test`.

## Arquitectura por capas

Organizada por módulo de negocio en `src/modules/<modulo>/`:

- `*.routes.ts`: define la URL y aplica middlewares (`auth`, `requireRole`, `validate(schema)`). Nada más.
- `*.controller.ts`: lee `req`, llama al servicio y arma la respuesta. Sin lógica de negocio.
- `*.service.ts`: reglas de negocio (las RN de los requerimientos). Es lo que más se prueba. No depende de `req` ni `res`.
- `*.schemas.ts`: esquemas Zod de body, params y query.
- Acceso a datos con Prisma desde el servicio. Si un módulo crece, se extrae a `*.repository.ts`.

Piezas transversales: `src/config/env.ts` (valida variables con Zod al arrancar), `src/lib/` (prisma, supabase, mailer, logger, sentry), `src/middlewares/`, `src/errors/AppError.ts`.

Reglas:

- Los errores de negocio se lanzan como `AppError` con código HTTP y un mensaje de usuario. El `errorHandler` es el único que responde errores.
- Toda entrada (body, params, query) se valida con Zod antes de llegar al controlador.
- `app.ts` crea la app sin levantar el servidor; `server.ts` lo arranca. Así Supertest prueba sin abrir puertos.
- Los pagos van detrás de la interfaz `PaymentProvider`. No llames a `FakePaymentProvider` directamente desde el resto del código.

## Base de datos

- Esquema en `prisma/schema.prisma`; el esquema final completo está en la sección 6 de la guía. Cada MVP agrega sus modelos con su migración (tabla 6.3), incluyendo los campos de relación inversa en `User` y `Book`.
- Las migraciones usan `DIRECT_URL` (sin pooler). La aplicación usa `DATABASE_URL` (con pooler).
- Lo que Prisma no expresa (índices `pg_trgm`, índice único parcial de licencia activa, `CHECK` de precios) va en migraciones SQL creadas con `--create-only` y editadas antes de aplicarlas. Están en la sección 6.1 de la guía.
- No edites una migración ya aplicada: crea otra.
- El cliente generado queda en `generated/prisma/` y no se versiona.
- Las operaciones que tocan varias tablas (aprobar un pago, crear licencia, comprar con alquiler vigente) van dentro de una transacción.

## Autenticación

- Access token JWT de 15 minutos con `{ sub, role }`, enviado en `Authorization: Bearer`.
- Refresh token aleatorio de 7 días en cookie `httpOnly`, `Secure`, `SameSite=Lax`, ruta `/auth`. En base solo se guarda su hash, y cada uso lo rota.
- Contraseñas con `bcryptjs` (costo 12). Códigos de verificación y tokens de recuperación con hash SHA-256.
- `express-rate-limit` en login, registro, verificación, reenvío de código y recuperación de contraseña.
- Un usuario bloqueado o eliminado no debe poder usar un access token vigente: el middleware `auth` valida el estado del usuario (ver punto 4 de `docs/Huecos y decisiones pendientes.md`).

## Archivos

- Subida con `multer` en memoria; valida tipo y tamaño antes de subir a Supabase.
- Portadas en el bucket público `covers`; EPUB en el bucket privado `ebooks`, ruta `books/<bookId>.epub`.
- Para leer, `createSignedUrl(epub_path, 300)` solo después de validar la licencia.

## Pruebas

- Unitarias con Vitest junto al servicio (`*.service.test.ts`). Cubre cada RN: licencias, pagos, verificación.
- Integración con Supertest contra `app`, en `tests/`. Usa una base aparte (rama `test` de Neon, `.env.test`).
- Cobertura mínima de 80% en todo el backend (ver `CLAUDE.md` raíz).
- Desde el MVP 4, cada endpoint del panel tiene una prueba que verifica el 403 para el rol que no debe acceder.

## Documentación del API

Cada endpoint nuevo se documenta en Swagger (`/docs`, definido en `src/docs/openapi.ts`) en la misma HU.

## Seguridad

`helmet`, CORS restringido a `FRONTEND_URL`, `trust proxy` activado por estar detrás de Render, límite de 1 MB en JSON, logs estructurados con `pino` sin datos sensibles (contraseñas, tokens, tarjeta). Los errores no controlados se envían a Sentry con la ruta y el id de usuario, nunca con datos personales.

## Variables de entorno

Las define y valida `src/config/env.ts`. Cada variable nueva se agrega también a `.env.example` con un valor de ejemplo. Nunca commitees `.env`.
