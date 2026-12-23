# Guía de configuración del proyecto

Dec 19, 2026 · @Angelica

Paso a paso para montar el backend, el frontend, la base de datos y los servicios externos, más el esquema completo de la base de datos y el mapa de qué tablas y endpoints usa cada historia de usuario. Complementa a *Requerimientos v2* y a los documentos de cada MVP.

## 1. Requisitos previos

- **Node.js 24 LTS** (Prisma 7 pide Node 22.18+ o 24.11+). Recomendado instalarlo con `nvm` (o `nvm-windows`).
- **Git** y una cuenta de **GitHub**.
- Cuentas gratuitas en: **Neon** (base de datos), **Supabase** (archivos), **Render** (backend), **Vercel** (frontend), **Resend** (correos), **Sentry** (errores).
- Editor: VS Code con las extensiones ESLint, Prettier, Prisma y Tailwind CSS IntelliSense.

**Región:** crea todo en Estados Unidos este (Neon `AWS us-east-1`, Supabase `East US`, Render `Virginia`) para que backend, base de datos y archivos estén cerca y respondan rápido.

**Versiones de referencia (diciembre 2026):** Express 5, Prisma ORM 7 (la 8 todavía es release candidate, no usarla), Zod 4, React 19, Vite, Tailwind CSS 4, React Router 7, TanStack Query 5.

## 2. Estructura del repositorio

Un solo repositorio (monorepo simple) con dos proyectos independientes:

```text
ebooks-app/
├── backend/            API Express + Prisma
├── frontend/           React + Vite
├── .github/workflows/  CI y tarea diaria
├── .gitignore
└── README.md
```

`.gitignore` en la raíz: `node_modules/`, `dist/`, `.env`, `.env.*` (excepto `.env.example`), `backend/generated/`, `coverage/`.

**Ramas:** `main` (lo que está desplegado) y una rama por historia: `feature/HU-1.3-crear-libros`. Se integra con pull request cuando pasa el CI.

## 3. Servicios externos

### 3.1 Neon (PostgreSQL)

1. Crear proyecto `ebooks-app`, Postgres 17, región `AWS us-east-1`.
2. En *Connection details* copiar dos cadenas:
   - **Pooled** (el host contiene `-pooler`): la usa la aplicación → `DATABASE_URL`.
   - **Direct** (sin `-pooler`): la usa Prisma para migraciones → `DIRECT_URL`.
3. Opcional: crear una rama `dev` de la base para trabajar local sin tocar la de producción.

### 3.2 Supabase (Storage)

1. Crear proyecto `ebooks-app`. Solo se usará Storage (la base de datos de Supabase no se usa).
2. Storage → crear buckets:
   - `covers`: **público**, tipos `image/jpeg, image/png, image/webp`, máximo 2 MB.
   - `ebooks`: **privado**, tipo `application/epub+zip`, máximo 50 MB.
3. Project Settings → API: copiar `Project URL` → `SUPABASE_URL` y la clave **service\_role** → `SUPABASE_SERVICE_ROLE_KEY`. Esta clave **solo va en el backend**; nunca en el frontend ni en GitHub.
4. Recordatorio: el proyecto gratuito se pausa tras 1 semana sin uso; se reactiva desde el panel.

### 3.3 Resend (correos)

1. Crear API key → `RESEND_API_KEY`.
2. Sin dominio propio solo se puede enviar desde `onboarding@resend.dev` y a tu propio correo, suficiente para desarrollo. Para enviar a otros correos hace falta verificar un dominio (o usar Brevo, que permite verificar un remitente individual).

### 3.4 Sentry

Crear dos proyectos: `ebooks-backend` (plataforma Node/Express) y `ebooks-frontend` (React). Copiar cada DSN.

## 4. Backend

### 4.1 Crear el proyecto

```bash
mkdir backend && cd backend
npm init -y
npm pkg set type=module

# Dependencias de ejecución
npm install express cors helmet cookie-parser express-rate-limit zod \
  bcryptjs jsonwebtoken multer dotenv pino pino-http \
  @prisma/client@7 @prisma/adapter-pg pg \
  @supabase/supabase-js resend pdfkit swagger-ui-express @sentry/node

# Dependencias de desarrollo
npm install -D typescript tsx tsup prisma@7 vitest supertest \
  @types/node @types/express @types/cors @types/cookie-parser \
  @types/jsonwebtoken @types/multer @types/pdfkit @types/pg \
  @types/supertest @types/swagger-ui-express \
  eslint @eslint/js typescript-eslint prettier

npx tsc --init
npx prisma init --datasource-provider postgresql --output ../generated/prisma
```

### 4.2 `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "outDir": "dist",
    "rootDir": ".",
    "noEmit": true
  },
  "include": ["src", "prisma", "tests", "generated"]
}
```

El código se compila con **tsup** (empaqueta y resuelve los imports), y `tsc` solo se usa para revisar tipos.

### 4.3 Scripts de `package.json`

```json
"scripts": {
  "dev": "tsx watch src/server.ts",
  "build": "tsup src/server.ts --format esm --target node24 --clean",
  "start": "node dist/server.js",
  "typecheck": "tsc",
  "lint": "eslint .",
  "test": "vitest run",
  "test:watch": "vitest",
  "db:migrate": "prisma migrate dev",
  "db:deploy": "prisma migrate deploy",
  "db:generate": "prisma generate",
  "db:seed": "tsx prisma/seed.ts",
  "db:studio": "prisma studio"
}
```

### 4.4 Configuración de Prisma

Archivo de configuración creado por `prisma init` (`prisma.config.ts`). Las migraciones usan la conexión **directa**:

```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env["DIRECT_URL"] },
});
```

Cliente para la aplicación, con la conexión **pooled** (`src/lib/prisma.ts`):

```ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { env } from "../config/env";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
```

### 4.5 Estructura de carpetas

Organizada por módulo de negocio; cada módulo tiene sus capas.

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── generated/prisma/        (generado, no se versiona)
├── src/
│   ├── server.ts            arranca el servidor
│   ├── app.ts               crea la app Express (middlewares y rutas)
│   ├── config/env.ts        lee y valida variables de entorno con Zod
│   ├── lib/                 prisma.ts, supabase.ts, mailer.ts, logger.ts, sentry.ts
│   ├── middlewares/         auth.ts, requireRole.ts, validate.ts, rateLimit.ts, errorHandler.ts
│   ├── errors/AppError.ts   errores de negocio con código HTTP
│   ├── modules/
│   │   ├── auth/            auth.routes.ts, auth.controller.ts, auth.service.ts, auth.schemas.ts
│   │   ├── books/
│   │   ├── authors/
│   │   ├── genres/
│   │   ├── publishers/
│   │   ├── me/              perfil, biblioteca, progreso de lectura
│   │   ├── licenses/
│   │   ├── orders/
│   │   ├── payments/        payment.provider.ts (interfaz), fake.provider.ts
│   │   ├── receipts/
│   │   ├── admin/           dashboard, usuarios, auditoría, reportes, configuración
│   │   └── jobs/            tarea diaria
│   └── docs/openapi.ts      definición Swagger
├── tests/                   pruebas de integración con supertest
├── .env.example
└── package.json
```

**Responsabilidad de cada capa:**

- `*.routes.ts`: define la URL, aplica middlewares (`auth`, `requireRole`, `validate(schema)`) y llama al controlador.
- `*.controller.ts`: lee `req`, llama al servicio y arma la respuesta. Sin lógica de negocio.
- `*.service.ts`: reglas de negocio (aquí van las RN). Es lo que más se prueba.
- `*.schemas.ts`: esquemas Zod de entrada (body, params, query).
- El acceso a datos se hace con Prisma desde el servicio; si un módulo crece, se extrae a `*.repository.ts`.

### 4.6 Variables de entorno (`.env.example`)

```bash
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

# Neon
DATABASE_URL=postgresql://user:pass@ep-xxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require

# Autenticación (generar con: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

# Supabase Storage
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_BUCKET_COVERS=covers
SUPABASE_BUCKET_EBOOKS=ebooks

# Correos
RESEND_API_KEY=
MAIL_FROM=onboarding@resend.dev

# Tarea diaria y pagos simulados
JOBS_TOKEN=
PAYMENT_WEBHOOK_SECRET=

# Sentry
SENTRY_DSN=
```

`src/config/env.ts` valida todo con Zod al arrancar: si falta una variable, el servidor no inicia y dice cuál falta.

### 4.7 `app.ts` (esqueleto)

```ts
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { errorHandler } from "./middlewares/errorHandler";
import { authRoutes } from "./modules/auth/auth.routes";
import { bookRoutes } from "./modules/books/books.routes";

export const app = express();

app.set("trust proxy", 1);               // detrás del proxy de Render/Vercel
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(pinoHttp({ logger }));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/auth", authRoutes);
app.use("/books", bookRoutes);
// ... resto de módulos

app.use(errorHandler);                   // siempre al final
```

### 4.8 Autenticación (resumen de implementación)

- **Access token** JWT de 15 min con `{ sub: userId, role }`, enviado por el front en `Authorization: Bearer`.
- **Refresh token** aleatorio de 7 días en cookie `httpOnly`, `Secure`, `SameSite=Lax`, ruta `/auth`. En base se guarda solo su hash (`refresh_tokens`). Cada uso lo rota (se revoca y se emite uno nuevo).
- Middleware `auth` verifica el access token; `requireRole("ADMIN")` o `requireRole("ADMIN","SUPPORT")` revisa el rol.
- Contraseñas con `bcryptjs` (costo 12). Códigos de verificación y tokens de recuperación guardados con hash SHA-256.
- `express-rate-limit` en `/auth/login`, `/auth/register`, `/auth/verify-email`, `/auth/resend-code` y `/auth/forgot-password`.

### 4.9 Archivos (Supabase Storage)

- Subida desde el panel: `multer` en memoria → validar tipo y tamaño → `supabase.storage.from("ebooks").upload("books/<bookId>.epub", buffer)`. Guardar la ruta en `books.epub_path`.
- Portadas: bucket público; la URL pública se arma con `getPublicUrl(path)`.
- Lectura: `createSignedUrl(epub_path, 300)` (5 minutos) solo después de validar la licencia.

### 4.10 Pruebas

- **Vitest** para unitarias de servicios (`*.service.test.ts` junto al servicio).
- **Supertest** para integración contra `app` (sin levantar el servidor), en `tests/`.
- Base de pruebas: una rama de Neon `test`, con `DATABASE_URL` propia en `.env.test`.

## 5. Frontend

### 5.1 Crear el proyecto

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend

npm install react-router @tanstack/react-query react-hook-form zod @hookform/resolvers \
  react-reader @sentry/react clsx
npm install -D tailwindcss @tailwindcss/vite prettier prettier-plugin-tailwindcss

# MVP 4
npm install recharts
```

### 5.2 `vite.config.ts`

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
```

El front siempre llama a `/api/...`. En local, Vite lo redirige al backend; en producción lo hace Vercel (ver 7.2). Así front y API comparten dominio y la cookie del refresh token funciona en todos los navegadores, incluido Safari.

### 5.3 Tailwind 4 y modo oscuro (`src/index.css`)

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

El modo oscuro se activa agregando la clase `dark` a `<html>` (MVP 4).

### 5.4 Estructura de carpetas

```text
frontend/src/
├── main.tsx               monta la app, Sentry, QueryClient
├── app/
│   ├── router.tsx         rutas públicas, de cliente y de admin
│   └── providers.tsx      QueryClientProvider, AuthProvider, ThemeProvider
├── lib/
│   ├── api.ts             fetch con token, refresh automático y manejo de errores
│   └── format.ts          formato COP, fechas
├── styles/
│   └── theme.css          tokens del design system (@theme de Tailwind 4)
├── components/ui/         design system (atomic design); index.ts re-exporta todo
│   ├── atoms/             Button, Input, Badge, Spinner, Label, Icon
│   ├── molecules/         FormField, BookCard, Pagination, Alert, StatusTag
│   └── organisms/         DataTable, Modal, ConfirmDialog, BookGrid, Toast
├── components/layout/     PublicLayout, AdminLayout, ProtectedRoute
├── features/
│   ├── auth/              login, registro, verificar código, recuperar contraseña
│   ├── catalog/           listado, filtros, búsqueda, detalle
│   ├── library/           mi biblioteca
│   ├── reader/            lector EPUB
│   ├── checkout/          checkout, pago simulado, resultado
│   ├── account/           perfil, mis pagos
│   └── admin/             libros, autores, géneros, editoriales, ventas, usuarios, dashboard...
└── index.css
```

Cada carpeta de `features/` contiene sus páginas, componentes, hooks de TanStack Query (`useBooks`, `useCreateBook`) y esquemas Zod de formularios.

Reglas de `components/ui/`: un átomo no importa de moléculas ni organismos, una molécula solo de átomos, un organismo de ambos. Solo reciben props (sin llamadas al API ni hooks de TanStack Query); lo que conoce el dominio y trae sus datos va en `features/`. Cada componente lleva su prueba al lado (`Button.test.tsx`).

### 5.5 Variables de entorno

```bash
VITE_SENTRY_DSN=
```

Todo lo que empieza con `VITE_` es público (queda en el navegador): nunca poner claves secretas.

### 5.6 Rutas principales

| Ruta | Acceso | MVP |
| --- | --- | --- |
| `/` y `/libros` | Público | 1 |
| `/libros/:id` | Público | 1 |
| `/admin/login` | Público | 1 |
| `/admin/libros`, `/admin/autores`, `/admin/generos`, `/admin/editoriales` | Admin | 1 |
| `/registro`, `/verificar`, `/login`, `/recuperar`, `/restablecer` | Público | 2 |
| `/mi-biblioteca`, `/leer/:bookId`, `/cuenta` | Cliente | 2 |
| `/checkout/:orderId`, `/pago/:paymentId` | Cliente | 3 |
| `/cuenta/pagos` | Cliente | 3 |
| `/admin/ventas` | Admin, Soporte | 3 |
| `/admin` (dashboard), `/admin/usuarios`, `/admin/auditoria`, `/admin/configuracion` | Según permisos | 4 |

## 6. Base de datos: esquema completo

Esquema Prisma completo (`backend/prisma/schema.prisma`). Los nombres en código van en camelCase y en la base en snake\_case gracias a `@map`. Montos en **pesos enteros** (`Int`).

No hace falta crearlo todo el primer día: cada MVP agrega sus modelos con su propia migración (ver 6.3).

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

// ---------- Enums ----------
enum Role {
  CLIENT
  SUPPORT
  ADMIN
}

enum UserStatus {
  PENDING_VERIFICATION
  ACTIVE
  BLOCKED
}

enum BookStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum OrderType {
  PURCHASE
  RENTAL
}

enum OrderStatus {
  PENDING
  PAID
  FAILED
  CANCELED
}

enum PaymentStatus {
  PENDING
  APPROVED
  REJECTED
}

enum LicenseStatus {
  ACTIVE
  EXPIRED
  REVOKED
}

// ---------- Identidad (MVP 1 y 2) ----------
model User {
  id              String     @id @default(uuid()) @db.Uuid
  email           String     @unique @db.VarChar(255)
  passwordHash    String     @map("password_hash")
  fullName        String     @map("full_name") @db.VarChar(150)
  role            Role       @default(CLIENT)
  status          UserStatus @default(PENDING_VERIFICATION)
  emailVerifiedAt DateTime?  @map("email_verified_at")
  termsAcceptedAt DateTime?  @map("terms_accepted_at")
  blockedReason   String?    @map("blocked_reason") @db.VarChar(255)
  createdAt       DateTime   @default(now()) @map("created_at")
  updatedAt       DateTime   @updatedAt @map("updated_at")
  deletedAt       DateTime?  @map("deleted_at")

  verificationCodes EmailVerificationCode[]
  resetTokens       PasswordResetToken[]
  refreshTokens     RefreshToken[]
  orders            Order[]
  licenses          License[]
  readingProgress   ReadingProgress[]
  auditLogs         AuditLog[]

  @@index([role, status])
  @@map("users")
}

model EmailVerificationCode {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  codeHash  String    @map("code_hash")
  attempts  Int       @default(0)
  expiresAt DateTime  @map("expires_at")
  usedAt    DateTime? @map("used_at")
  createdAt DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
  @@map("email_verification_codes")
}

model PasswordResetToken {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  tokenHash String    @unique @map("token_hash")
  expiresAt DateTime  @map("expires_at")
  usedAt    DateTime? @map("used_at")
  createdAt DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("password_reset_tokens")
}

model RefreshToken {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  tokenHash String    @unique @map("token_hash")
  userAgent String?   @map("user_agent") @db.VarChar(255)
  expiresAt DateTime  @map("expires_at")
  revokedAt DateTime? @map("revoked_at")
  createdAt DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("refresh_tokens")
}

// ---------- Catálogo (MVP 1) ----------
model Author {
  id        String    @id @default(uuid()) @db.Uuid
  fullName  String    @map("full_name") @db.VarChar(150)
  bio       String?   @db.Text
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  deletedAt DateTime? @map("deleted_at")

  books BookAuthor[]

  @@map("authors")
}

model Genre {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @unique @db.VarChar(80)
  slug      String   @unique @db.VarChar(80)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  books BookGenre[]

  @@map("genres")
}

model Publisher {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @unique @db.VarChar(150)
  country   String?  @db.VarChar(80)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  books Book[]

  @@map("publishers")
}

model Book {
  id              String     @id @default(uuid()) @db.Uuid
  title           String     @db.VarChar(255)
  subtitle        String?    @db.VarChar(255)
  isbn13          String?    @unique @db.Char(13)
  language        String     @db.VarChar(5)          // código ISO: es, en, fr...
  publicationYear Int?       @map("publication_year")
  pages           Int?
  synopsis        String     @db.Text
  publisherId     String?    @map("publisher_id") @db.Uuid
  coverPath       String?    @map("cover_path")
  epubPath        String?    @map("epub_path")
  epubSizeBytes   Int?       @map("epub_size_bytes")
  purchasePrice   Int        @map("purchase_price")  // COP
  rentalPrice     Int        @map("rental_price")    // COP
  rentalDays      Int        @default(14) @map("rental_days")
  status          BookStatus @default(DRAFT)
  publishedAt     DateTime?  @map("published_at")
  createdAt       DateTime   @default(now()) @map("created_at")
  updatedAt       DateTime   @updatedAt @map("updated_at")
  deletedAt       DateTime?  @map("deleted_at")

  publisher       Publisher?        @relation(fields: [publisherId], references: [id], onDelete: SetNull)
  authors         BookAuthor[]
  genres          BookGenre[]
  orders          Order[]
  licenses        License[]
  readingProgress ReadingProgress[]

  @@index([status, publishedAt])
  @@index([language])
  @@map("books")
}

model BookAuthor {
  bookId   String @map("book_id") @db.Uuid
  authorId String @map("author_id") @db.Uuid
  position Int    @default(0)                        // orden de aparición

  book   Book   @relation(fields: [bookId], references: [id], onDelete: Cascade)
  author Author @relation(fields: [authorId], references: [id], onDelete: Restrict)

  @@id([bookId, authorId])
  @@index([authorId])
  @@map("book_authors")
}

model BookGenre {
  bookId  String @map("book_id") @db.Uuid
  genreId String @map("genre_id") @db.Uuid

  book  Book  @relation(fields: [bookId], references: [id], onDelete: Cascade)
  genre Genre @relation(fields: [genreId], references: [id], onDelete: Restrict)

  @@id([bookId, genreId])
  @@index([genreId])
  @@map("book_genres")
}

// ---------- Ventas y acceso (MVP 2 y 3) ----------
model Order {
  id         String      @id @default(uuid()) @db.Uuid
  userId     String      @map("user_id") @db.Uuid
  bookId     String      @map("book_id") @db.Uuid
  licenseId  String?     @map("license_id") @db.Uuid  // se asigna al pagar
  type       OrderType
  rentalDays Int?        @map("rental_days")           // copia al crear la orden
  amount     Int                                       // copia del precio (COP)
  currency   String      @default("COP") @db.Char(3)
  status     OrderStatus @default(PENDING)
  paidAt     DateTime?   @map("paid_at")
  createdAt  DateTime    @default(now()) @map("created_at")
  updatedAt  DateTime    @updatedAt @map("updated_at")

  user     User      @relation(fields: [userId], references: [id], onDelete: Restrict)
  book     Book      @relation(fields: [bookId], references: [id], onDelete: Restrict)
  license  License?  @relation(fields: [licenseId], references: [id], onDelete: SetNull)
  payments Payment[]

  @@index([userId, createdAt])
  @@index([status, createdAt])
  @@index([bookId])
  @@map("orders")
}

model Payment {
  id                String        @id @default(uuid()) @db.Uuid
  orderId           String        @map("order_id") @db.Uuid
  provider          String        @default("fake") @db.VarChar(30)
  providerReference String        @unique @map("provider_reference") @db.VarChar(100)
  cardLast4         String?       @map("card_last4") @db.Char(4)
  cardHolder        String?       @map("card_holder") @db.VarChar(150)
  status            PaymentStatus @default(PENDING)
  failureReason     String?       @map("failure_reason") @db.VarChar(255)
  processedAt       DateTime?     @map("processed_at")
  createdAt         DateTime      @default(now()) @map("created_at")
  updatedAt         DateTime      @updatedAt @map("updated_at")

  order   Order    @relation(fields: [orderId], references: [id], onDelete: Restrict)
  receipt Receipt?

  @@index([orderId])
  @@index([status, createdAt])
  @@map("payments")
}

model License {
  id               String        @id @default(uuid()) @db.Uuid
  userId           String        @map("user_id") @db.Uuid
  bookId           String        @map("book_id") @db.Uuid
  type             OrderType                          // PURCHASE o RENTAL
  startsAt         DateTime      @map("starts_at")
  expiresAt        DateTime?     @map("expires_at")   // null = compra (permanente)
  status           LicenseStatus @default(ACTIVE)
  expiryNotifiedAt DateTime?     @map("expiry_notified_at") // aviso "vence mañana" ya enviado
  revokedAt        DateTime?     @map("revoked_at")
  revokedReason    String?       @map("revoked_reason") @db.VarChar(255)
  createdAt        DateTime      @default(now()) @map("created_at")
  updatedAt        DateTime      @updatedAt @map("updated_at")

  user   User    @relation(fields: [userId], references: [id], onDelete: Restrict)
  book   Book    @relation(fields: [bookId], references: [id], onDelete: Restrict)
  orders Order[]                                      // compra inicial + extensiones

  @@index([userId, status])
  @@index([status, expiresAt])
  @@map("licenses")
}

model Receipt {
  id            String   @id @default(uuid()) @db.Uuid
  paymentId     String   @unique @map("payment_id") @db.Uuid
  number        Int      @unique @default(autoincrement())  // se muestra como CP-000123
  customerName  String   @map("customer_name") @db.VarChar(150)  // copia: sobrevive a la anonimización
  customerEmail String   @map("customer_email") @db.VarChar(255)
  bookTitle     String   @map("book_title") @db.VarChar(255)
  orderType     OrderType @map("order_type")
  rentalDays    Int?     @map("rental_days")
  amount        Int
  currency      String   @db.Char(3)
  cardLast4     String?  @map("card_last4") @db.Char(4)
  issuedAt      DateTime @default(now()) @map("issued_at")

  payment Payment @relation(fields: [paymentId], references: [id], onDelete: Restrict)

  @@map("receipts")
}

model ReadingProgress {
  userId     String   @map("user_id") @db.Uuid
  bookId     String   @map("book_id") @db.Uuid
  location   String   @db.VarChar(500)              // CFI de epub.js
  percentage Decimal? @db.Decimal(5, 2)
  updatedAt  DateTime @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  book Book @relation(fields: [bookId], references: [id], onDelete: Cascade)

  @@id([userId, bookId])
  @@map("reading_progress")
}

// ---------- Operación (MVP 4) ----------
model AuditLog {
  id          String   @id @default(uuid()) @db.Uuid
  actorUserId String?  @map("actor_user_id") @db.Uuid
  action      String   @db.VarChar(50)     // CREATE, UPDATE, DELETE, BLOCK, REVOKE, ROLE_CHANGE...
  entityType  String   @map("entity_type") @db.VarChar(50)
  entityId    String?  @map("entity_id") @db.VarChar(100)
  diff        Json?                         // { before: {...}, after: {...} }
  ip          String?  @db.VarChar(45)
  createdAt   DateTime @default(now()) @map("created_at")

  actor User? @relation(fields: [actorUserId], references: [id], onDelete: SetNull)

  @@index([entityType, entityId])
  @@index([actorUserId, createdAt])
  @@index([createdAt])
  @@map("audit_logs")
}

model Setting {
  key       String   @id @db.VarChar(80)
  value     Json
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("settings")
}
```

### 6.1 SQL adicional (migraciones manuales)

Algunas cosas no se pueden expresar en Prisma. Se crean con `npx prisma migrate dev --create-only --name <nombre>` y se edita el SQL generado antes de aplicarlo.

**Búsqueda por texto (MVP 1):**

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX books_title_trgm_idx ON books USING gin (title gin_trgm_ops);
CREATE INDEX authors_full_name_trgm_idx ON authors USING gin (full_name gin_trgm_ops);
```

**Una sola licencia activa por usuario y libro (MVP 2):**

```sql
CREATE UNIQUE INDEX licenses_one_active_per_user_book
  ON licenses (user_id, book_id)
  WHERE status = 'ACTIVE';
```

**Validaciones de montos y días:**

```sql
ALTER TABLE books ADD CONSTRAINT books_prices_check
  CHECK (purchase_price >= 0 AND rental_price >= 0 AND rental_days BETWEEN 1 AND 365);
ALTER TABLE orders ADD CONSTRAINT orders_amount_check CHECK (amount >= 0);
```

### 6.2 Datos semilla (`prisma/seed.ts`)

- 1 administrador (`admin@ebooks.test`, estado `ACTIVE`, contraseña desde una variable `SEED_ADMIN_PASSWORD`).
- 1 usuario de soporte y 2 clientes de prueba (MVP 4).
- 8 a 10 géneros (Novela, Poesía, Ciencia ficción, Filosofía, Historia, Infantil, Teatro, Ensayo).
- 10 a 20 libros de dominio público de Proyecto Gutenberg con portada y EPUB subidos a Supabase (por ejemplo: *Don Quijote*, *María* de Jorge Isaacs, *La Celestina*, *Fortunata y Jacinta*, *Pride and Prejudice*).
- Settings: `default_rental_days = 14`, `currency = "COP"`, `receipt_business_name`, `receipt_footer`.

### 6.3 Qué modelos crea cada MVP

| MVP | Migración | Modelos |
| --- | --- | --- |
| 1 | `init_catalog` | `User`, `RefreshToken`, `Author`, `Genre`, `Publisher`, `Book`, `BookAuthor`, `BookGenre` + SQL de búsqueda y precios |
| 2 | `accounts_and_licenses` | `EmailVerificationCode`, `PasswordResetToken`, `Order`, `License`, `ReadingProgress` + índice de licencia activa |
| 3 | `payments_and_receipts` | `Payment`, `Receipt` |
| 4 | `admin_ops` | `AuditLog`, `Setting` |

### 6.4 Diagrama de relaciones (resumen)

```text
users ──< orders >── books ──< book_authors >── authors
  │         │           │ └──< book_genres >── genres
  │         │           └── publishers
  │         ├──< payments ── receipts
  │         └── licenses
  ├──< licenses >── books
  ├──< reading_progress >── books
  ├──< refresh_tokens / email_verification_codes / password_reset_tokens
  └──< audit_logs
```

`──<` = uno a muchos.

## 7. Despliegue

### 7.1 Backend en Render

- *New Web Service* → conectar el repositorio → **Root Directory:** `backend`, región Virginia, plan Free.
- **Build Command:** `npm ci && npx prisma generate && npm run build && npx prisma migrate deploy`
- **Start Command:** `npm start`
- **Health check path:** `/health`
- Variables: todas las de `.env.example` con valores de producción, más `NODE_VERSION=24`. `FRONTEND_URL` = URL de Vercel.

### 7.2 Frontend en Vercel

- *Add New Project* → repositorio → **Root Directory:** `frontend`, framework Vite.
- Variable `VITE_SENTRY_DSN`.
- `frontend/vercel.json` para enviar `/api` al backend y que las rutas del SPA funcionen al recargar:

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://TU-BACKEND.onrender.com/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### 7.3 GitHub Actions

**`.github/workflows/ci.yml`**: en cada push y pull request, por separado para `backend` y `frontend`: `npm ci`, `npm run lint`, `npm run typecheck` (o `tsc -b` en el front), `npm test`, `npm run build`.

Incluye `npm audit --audit-level=high` como paso adicional en cada job. Se crea en el MVP 1, después del scaffold de `backend/` y `frontend/` (ver tareas técnicas del MVP 1).

**`.github/workflows/codeql.yml`**: escaneo de seguridad con CodeQL (`github/codeql-action`, lenguaje `javascript-typescript`) en push a `main`, pull requests y una vez por semana. Es gratis en repositorios públicos; en uno privado requiere GitHub Code Security, así que en ese caso se omite.

**`.github/dependabot.yml`** (configuración, no workflow): actualizaciones semanales de `npm` en `/backend` y `/frontend`, y de `github-actions` en `/`. Agrupar las actualizaciones menores y de parche para limitar los pull requests.

**`.github/workflows/daily-job.yml`** (desde el MVP 2):

```yaml
name: Tarea diaria
on:
  schedule:
    - cron: "0 13 * * *"   # 8:00 a.m. hora Colombia
  workflow_dispatch: {}     # permite ejecutarla a mano
jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - name: Llamar al endpoint
        run: |
          curl -fsS -X POST \
            -H "Authorization: Bearer ${{ secrets.JOBS_TOKEN }}" \
            --max-time 120 \
            https://TU-BACKEND.onrender.com/jobs/daily
```

`--max-time 120` da tiempo a que Render despierte. GitHub desactiva los workflows programados en repositorios públicos tras 60 días sin actividad; un commit los reactiva.

## 8. Mapa de historias de usuario

Qué tablas y endpoints toca cada historia. Rutas del API sin el prefijo `/api`.

### MVP 1: Catálogo

| HU | Tablas | Endpoints | Pantallas |
| --- | --- | --- | --- |
| 1.0 Design system base | — | — | — (tokens y `components/ui/`) |
| 1.1 Login admin | `users`, `refresh_tokens` | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` | `/admin/login` |
| 1.2 Autores, géneros, editoriales | `authors`, `genres`, `publishers` | `GET/POST /admin/authors`, `PATCH/DELETE /admin/authors/:id` (igual para `genres` y `publishers`) | `/admin/autores`, `/admin/generos`, `/admin/editoriales` |
| 1.3 Crear y editar libros | `books`, `book_authors`, `book_genres` + Storage | `GET/POST /admin/books`, `GET/PATCH /admin/books/:id`, `POST /admin/books/:id/cover`, `POST /admin/books/:id/epub` | `/admin/libros`, `/admin/libros/nuevo`, `/admin/libros/:id` |
| 1.4 Publicar y archivar | `books` | `PATCH /admin/books/:id/status` | `/admin/libros` |
| 1.5 Explorar catálogo | `books`, `genres`, `authors` | `GET /books?genre=&author=&language=&minPrice=&maxPrice=&page=`, `GET /genres`, `GET /authors` | `/libros` |
| 1.6 Buscar | `books`, `authors` | `GET /books?q=` | `/libros` |
| 1.7 Detalle | `books` + relaciones | `GET /books/:id` | `/libros/:id` |
| 1.8 Responsive | — | — | Todas |

### MVP 2: Cuentas y lectura

| HU | Tablas | Endpoints | Pantallas |
| --- | --- | --- | --- |
| 2.1 Registro | `users`, `email_verification_codes` | `POST /auth/register` | `/registro` |
| 2.2 Verificar código | `users`, `email_verification_codes`, `refresh_tokens` | `POST /auth/verify-email` | `/verificar` |
| 2.3 Reenviar código | `email_verification_codes` | `POST /auth/resend-code` | `/verificar` |
| 2.4 Login cliente | `users`, `refresh_tokens` | (los de 1.1) | `/login` |
| 2.5 Recuperar contraseña | `password_reset_tokens`, `refresh_tokens` | `POST /auth/forgot-password`, `POST /auth/reset-password` | `/recuperar`, `/restablecer?token=` |
| 2.6 Perfil y cuenta | `users`, `refresh_tokens` | `PATCH /me`, `PATCH /me/password`, `DELETE /me` | `/cuenta` |
| 2.7 Comprar o alquilar (sin pago) | `orders`, `licenses` | `POST /orders` (en MVP 2 crea orden `PAID` y licencia de una vez), `GET /books/:id/my-access` | `/libros/:id` |
| 2.8 Mi biblioteca | `licenses`, `books` | `GET /me/library` | `/mi-biblioteca` |
| 2.9 Leer | `licenses`, `reading_progress` + Storage | `GET /books/:id/read-url`, `GET/PUT /me/reading-progress/:bookId` | `/leer/:bookId` |
| 2.10 Vencimiento | `licenses` | `POST /jobs/daily` | — |

### MVP 3: Pagos simulados y comprobantes

| HU | Tablas | Endpoints | Pantallas |
| --- | --- | --- | --- |
| 3.1 Checkout | `orders` | `POST /orders` (ahora crea orden `PENDING`), `GET /orders/:id` | `/checkout/:orderId` |
| 3.2 Pagar | `payments` | `POST /orders/:id/payments` (envía tarjeta de prueba), `GET /payments/:id` (consulta de estado) | `/checkout/:orderId`, `/pago/:paymentId` |
| 3.3 Webhook | `payments`, `orders`, `licenses`, `receipts` | `POST /payments/webhook` | — |
| 3.4 Mis pagos | `payments`, `orders`, `receipts` | `GET /me/payments` | `/cuenta/pagos` |
| 3.5 Comprobante | `receipts` | `GET /receipts/:id/pdf` | `/cuenta/pagos` |
| 3.6 Correos | `licenses` (`expiry_notified_at`) | `POST /jobs/daily` (ampliado) | — |
| 3.7 Órdenes abandonadas | `orders` | `POST /jobs/daily` (ampliado) | — |
| 3.8 Ventas en el panel | `orders`, `payments`, `receipts` | `GET /admin/orders`, `GET /admin/orders/:id` | `/admin/ventas` |
| 3.9 Sentry | — | — | — |

### MVP 4: Panel de administración

| HU | Tablas | Endpoints | Pantallas |
| --- | --- | --- | --- |
| 4.1 Dashboard | `orders`, `licenses`, `users`, `books` | `GET /admin/dashboard?from=&to=` | `/admin` |
| 4.2 Usuarios | `users`, `refresh_tokens`, `audit_logs` | `GET /admin/users`, `GET /admin/users/:id`, `POST /admin/users/:id/block`, `POST /admin/users/:id/unblock` | `/admin/usuarios` |
| 4.3 Roles | `users`, `audit_logs` | `PATCH /admin/users/:id/role` | `/admin/usuarios/:id` |
| 4.4 Revocar licencia | `licenses`, `audit_logs` | `POST /admin/licenses/:id/revoke` | `/admin/usuarios/:id` |
| 4.5 Auditoría | `audit_logs` | `GET /admin/audit-logs` | `/admin/auditoria` |
| 4.6 CSV | `orders`, `receipts` | `GET /admin/reports/sales.csv?from=&to=` | `/admin/ventas` |
| 4.7 Configuración | `settings` | `GET/PUT /admin/settings` | `/admin/configuracion` |
| 4.8 Modo oscuro | — | — | Todas |

## 9. Cómo trabajar cada historia de usuario

1. Crear la rama `feature/HU-x.y-nombre-corto` desde `main`.
2. Si la historia necesita tablas nuevas: editar `schema.prisma` y correr `npm run db:migrate -- --name <nombre>`.
3. Backend: esquemas Zod → servicio con sus reglas → pruebas unitarias del servicio → controlador y ruta → prueba de integración con supertest → documentar en Swagger.
4. Frontend: hook de TanStack Query → página y componentes → probar en celular (DevTools, 360 px).
5. Revisar uno a uno los escenarios Gherkin de la historia.
6. Abrir pull request; cuando el CI pase, integrar a `main` y verificar en el entorno desplegado.

## 10. Orden sugerido para empezar (MVP 1)

1. Crear cuentas y servicios (sección 3).
2. Repositorio y estructura (sección 2).
3. Backend mínimo con `/health` desplegado en Render.
4. Frontend mínimo desplegado en Vercel llamando a `/api/health`.
5. CI en GitHub Actions.
6. Migración `init_catalog` y seed.
7. HU-1.0 (design system) → 1.1 → 1.2 → 1.3 → 1.4 → 1.5 → 1.6 → 1.7, revisando 1.8 en cada pantalla.

Desplegar el esqueleto vacío primero (pasos 3 a 5) evita sorpresas de configuración al final.

Referencia de Prisma 7: [Quickstart PostgreSQL](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql).
