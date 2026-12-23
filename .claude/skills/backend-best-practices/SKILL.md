---
name: backend-best-practices
description: Buenas prácticas y patrones de código para el backend de ebooks-app (Express 5, TypeScript estricto, Prisma 7, Zod 4, Vitest, Supertest). Úsalo siempre que vayas a crear o modificar algo dentro de `backend/`: módulos, rutas, controladores, servicios, esquemas Zod, middlewares, migraciones Prisma, autenticación, subida de archivos, pagos, pruebas o documentación Swagger. Aplícalo también ante frases como "implementa la HU", "crea el endpoint", "agrega el servicio", "escribe las pruebas del backend", aunque el usuario no mencione el skill.
---

# Backend: buenas prácticas

Complementa `backend/CLAUDE.md` (stack, capas, auth, archivos, seguridad). Aquí van los patrones concretos para escribir código consistente. Si algo contradice `CLAUDE.md` o los documentos de `docs/`, mandan ellos.

## Flujo para un endpoint nuevo

Sigue este orden. Cada paso depende del anterior, y el servicio es lo que más importa probar.

1. `*.schemas.ts`: esquemas Zod de body, params y query + tipos inferidos.
2. `*.service.ts`: la regla de negocio (RN). Sin `req`/`res`.
3. `*.service.test.ts`: pruebas unitarias de cada RN, incluidos los caminos de error.
4. `*.controller.ts`: lee `req`, llama al servicio, responde.
5. `*.routes.ts`: URL + middlewares (`auth`, `requireRole`, `validate`).
6. `tests/<modulo>.test.ts`: integración con Supertest, incluido el 403 del rol que no debe entrar (obligatorio desde el MVP 4).
7. Swagger en `src/docs/openapi.ts`, en la misma HU.
8. Registra el router en `app.ts` y corre `npm run lint && npm run typecheck && npm test`.

## Patrones por capa

### Esquemas (Zod 4)

```ts
import { z } from "zod";

export const createBookSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(200),
    priceCop: z.number().int().positive(), // COP entero, nunca decimales
    authorIds: z.array(z.uuid()).min(1),
  }),
});
export type CreateBookInput = z.infer<typeof createBookSchema>["body"];
```

- Usa los formatos de Zod 4 (`z.uuid()`, `z.email()`), no los antiguos `z.string().uuid()`.
- Query strings llegan como texto: `z.coerce.number().int().min(1).default(1)`.
- Un esquema por request con `{ body, params, query }`, para que `validate(schema)` los revise juntos.
- Mensajes de error de validación en español, pensados para el usuario.

### Rutas: solo cableado

```ts
router.post("/", auth, requireRole("ADMIN"), validate(createBookSchema), booksController.create);
```

Sin lógica, sin `try/catch`, sin Prisma.

### Controladores: delgados

```ts
export const booksController = {
  create: async (req: Request, res: Response) => {
    const book = await booksService.create(req.body, req.user!.id);
    res.status(201).json(book);
  },
};
```

Express 5 propaga a `errorHandler` los errores de handlers `async`. No uses `try/catch` ni `express-async-errors`.

### Servicios: donde viven las RN

- Reciben datos ya validados y el id del actor como parámetros; nunca `req`.
- Fallos de negocio: `throw new AppError(409, "Ya tienes una licencia vigente de este libro")`. Mensaje de usuario, en español, sin detalles internos.
- Varias tablas = `prisma.$transaction(async (tx) => { ... })`. Dentro usa solo `tx`, nunca `prisma`.
- Valida la regla **dentro** de la transacción cuando hay riesgo de carrera (licencia activa única, aprobar un pago). La base también protege con el índice único parcial: captura el error `P2002` y tradúcelo a `AppError`.
- Selecciona campos explícitos (`select`) al devolver usuarios o entidades con datos sensibles; nunca devuelvas `passwordHash`, hashes de tokens ni `epub_path`.
- Soft delete: filtra `deletedAt: null` en cada consulta que corresponda.
- Listados siempre paginados (`skip`/`take` con tope máximo) con orden determinista.
- Servicios que dependen de tiempo o azar: recibe la fecha o inyéctala, para poder probar sin relojes reales.

### Errores

Solo `AppError` (de negocio) o errores inesperados. El `errorHandler` es el único que responde: mapea `AppError` a su código, `ZodError` a 400 y todo lo demás a 500 genérico + Sentry. Nunca respondas un error directo desde un controlador o servicio.

### Respuestas

JSON consistente: éxito devuelve el recurso (o `{ data, page, pageSize, total }` en listados); error devuelve `{ message }`. Códigos correctos: 201 crear, 204 sin cuerpo, 400 validación, 401 sin sesión, 403 sin permiso, 404, 409 conflicto de negocio.

## Reglas del dominio que es fácil olvidar

- **Auth genérica:** login, registro y recuperación nunca revelan si una cuenta existe. Mismo mensaje y mismo código en ambos caminos.
- **Acceso al EPUB:** la licencia vigente se valida en cada solicitud de `read-url`, justo antes de `createSignedUrl(path, 300)`. Nunca cachees ni guardes la URL firmada.
- **Pagos:** pasa siempre por la interfaz `PaymentProvider`. Una licencia solo se crea desde un pago aprobado, en una transacción.
- **Precios:** `Int` en COP. La orden copia el precio al crearse; no lo recalcules después desde el libro.
- **Tarjetas:** solo últimos 4 dígitos. Nunca registres el número, el CVV ni tokens en logs ni Sentry.
- **Roles:** `requireRole` en toda ruta de admin/soporte. El front oculta opciones, el backend decide.
- **Usuario bloqueado/eliminado:** `auth` consulta su estado en cada request; no confíes solo en el JWT.

## Prisma 7

- Importa el cliente desde `generated/prisma/client` vía `src/lib/prisma.ts`. No crees otro `PrismaClient`.
- Cambios de esquema: edita `schema.prisma`, agrega relaciones inversas en `User`/`Book`, `npm run db:migrate -- --name <nombre>`.
- SQL que Prisma no expresa (`pg_trgm`, índices parciales, `CHECK`): `--create-only`, edita el SQL, luego aplica.
- Nunca edites una migración aplicada. Crea otra.
- Evita N+1: usa `include`/`select` anidado o `findMany` con `in`, no consultas dentro de un `for`.
- `Date` de Prisma son UTC; formatea en el front.

## Pruebas

- **Unitarias (Vitest):** mockea Prisma y proveedores externos en el borde del servicio (`vi.mock`). Un `describe` por servicio y un `it` por RN, con nombres que digan la regla: `it("rechaza comprar si hay un alquiler vigente del mismo libro")`. Cubre el camino feliz y cada `AppError`.
- **Integración (Supertest):** `request(app)` contra `app.ts`, base de la rama `test` de Neon. Cada prueba crea sus datos y los limpia; no dependas del orden.
- Prueba los límites: sin token (401), rol incorrecto (403), body inválido (400), recurso ajeno o inexistente (404).
- Cobertura mínima 80% (líneas, funciones, ramas y sentencias) en el backend.
- Cada escenario Gherkin de la HU debe tener su prueba o quedar verificado a mano y anotado.

## Seguridad y operación

- Variables nuevas: agrégalas a `src/config/env.ts` (Zod) y a `.env.example`. Nunca leas `.env`.
- Logs con `logger` (pino), nunca `console.log`. No loguees contraseñas, tokens, tarjetas ni correos completos.
- Subidas: `multer` en memoria, valida mime **y** tamaño antes de enviar a Supabase. La clave `SUPABASE_SERVICE_ROLE_KEY` nunca sale del backend.
- Comparaciones de secretos/tokens con `crypto.timingSafeEqual` cuando aplique (tarea diaria, webhook).
- Rate limit en cualquier endpoint de auth o que envíe correos.
- Dependencia nueva: solo si está en la guía; si no, justifícala al usuario antes.

## TypeScript

- `strict`. Sin `any`: si es inevitable, comentario con el porqué. Usa `unknown` y estrecha con Zod.
- Tipos de entrada con `z.infer`; no los dupliques a mano.
- Extiende `Express.Request` (`req.user`) en un `.d.ts`, no con casts repetidos.
- Imports del proyecto sin extensión (tsup/tsx los resuelven); el proyecto es ESM.

## Antes de dar la HU por terminada

- [ ] `npm run lint`, `npm run typecheck`, `npm test` en verde.
- [ ] Cada escenario Gherkin cubierto por prueba.
- [ ] Endpoint documentado en Swagger.
- [ ] Sin secretos ni datos sensibles en código, logs o respuestas.
- [ ] Migración nueva (si aplica) revisada y `.env.example` actualizado.
