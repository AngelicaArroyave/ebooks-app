---
name: backend-unit-tests
description: Cómo escribir pruebas unitarias del backend de ebooks-app con Vitest (servicios de negocio, middlewares, utilidades, esquemas Zod). Úsalo siempre que haya que agregar, completar o corregir pruebas unitarias en `backend/`, o cuando se cree o cambie un `*.service.ts` y toque cubrir sus reglas de negocio (RN). Aplícalo ante frases como "agrega tests", "escribe pruebas unitarias", "cubre esta RN", "sube la cobertura", "falla este test", "mockea Prisma", aunque el usuario no mencione el skill. Para pruebas de integración con Supertest, usa solo la sección final de este skill como referencia.
---

# Backend: pruebas unitarias (Vitest)

Complementa `backend/CLAUDE.md` (sección Pruebas) y `backend-best-practices`. Las pruebas unitarias existen para proteger las **reglas de negocio** (RN-* de `docs/Requerimientos v2.md`): licencias, pagos, verificación, precios, roles. Un test que solo repite la implementación no protege nada; uno que falla cuando se rompe una regla, sí.

## Qué probar y qué no

Prueba:
- `*.service.ts`: cada RN, camino feliz y cada `AppError` posible. Es lo prioritario (cobertura mínima 80% en el backend).
- Middlewares (`auth`, `requireRole`, `validate`, `errorHandler`) con `req/res/next` falsos.
- Funciones puras: formateo, hashing de tokens, cálculo de fechas de vencimiento, esquemas Zod con casos límite.

No pruebes: controladores y rutas (los cubre integración), Prisma en sí, ni librerías de terceros. No uses la base de datos real en unitarias.

## Ubicación y nombres

- Junto al código: `src/modules/<modulo>/<modulo>.service.test.ts`.
- Un `describe` por función pública del servicio; un `it` por regla, con el nombre en español que dice la regla:
  `it("rechaza comprar un libro con alquiler vigente")`, no `it("test1")`.
- Código y variables en inglés; descripciones de `it` en español (describen reglas de negocio).

## Flujo

1. Lee la RN y los escenarios Gherkin de la HU. Cada escenario que toque el servicio = al menos un `it`.
2. Lista los casos: feliz, cada `AppError`, bordes (vencimiento exacto, precio 0, usuario bloqueado, recurso ajeno/inexistente).
3. Escribe primero el caso que falla por la regla; luego el feliz.
4. Corre `npx vitest run <archivo>` mientras avanzas, y al final `npm run lint && npm run typecheck && npm test`.

## Estructura de un test de servicio

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { ordersService } from "./orders.service";

vi.mock("../../lib/prisma", () => ({
  prisma: {
    book: { findFirst: vi.fn() },
    license: { findFirst: vi.fn() },
    order: { create: vi.fn() },
    $transaction: vi.fn(),
  },
}));

const db = vi.mocked(prisma, true); // tipado profundo

beforeEach(() => {
  vi.resetAllMocks();
  // La transacción ejecuta el callback con el mismo mock como `tx`.
  db.$transaction.mockImplementation(async (fn: any) => fn(db)); // any: callback sobrecargado de Prisma
});

describe("ordersService.create", () => {
  it("rechaza comprar un libro con alquiler vigente", async () => {
    db.book.findFirst.mockResolvedValue(makeBook());
    db.license.findFirst.mockResolvedValue(makeLicense({ type: "RENTAL" }));

    await expect(ordersService.create({ bookId: "b1" }, "u1")).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(db.order.create).not.toHaveBeenCalled(); // no hubo efectos
  });
});
```

Reglas del patrón:
- **Mockea en el borde:** `lib/prisma`, `lib/supabase`, `lib/mailer`, `PaymentProvider`. Nunca mockees el servicio que estás probando ni sus funciones internas.
- **Asevera el efecto, no la llamada interna:** qué se crea/actualiza (`toHaveBeenCalledWith(expect.objectContaining({...}))`) y que **no** se creó nada cuando la regla falla.
- **Errores:** `await expect(...).rejects.toMatchObject({ statusCode, message })`, o `toBeInstanceOf(AppError)`. Comprueba el código HTTP y que el mensaje no filtre datos internos.
- **Fábricas de datos** (`makeBook`, `makeUser`, `makeLicense`) en `src/test/factories.ts`, con valores por defecto válidos y `overrides`. Evita copiar objetos enormes en cada test.
- **Tiempo:** `vi.useFakeTimers(); vi.setSystemTime(new Date("2026-01-15T10:00:00Z"))` para vencimientos de licencias y alquileres; `vi.useRealTimers()` en `afterEach`. Prueba el borde exacto (un segundo antes y después del vencimiento).
- **Aleatoriedad / crypto:** mockea `crypto.randomBytes` solo si la salida importa; si no, aseva formato y que se guarda el hash, no el valor plano.
- Un test, una regla. Sin lógica (`if`, bucles) en el test; para varias entradas usa `it.each`.
- Tests independientes: `vi.resetAllMocks()` en `beforeEach`; nada compartido entre tests.

## Qué verificar según el dominio

- **Licencias/pagos:** ninguna licencia sin pago aprobado; una activa por usuario y libro; la creación va dentro de `$transaction`.
- **Precios:** enteros en COP; la orden guarda copia del precio del momento aunque el libro cambie después.
- **Auth:** mensajes genéricos idénticos para cuenta inexistente y credencial mala; tokens y códigos se guardan con hash, nunca en claro; refresh se rota; usuario bloqueado/eliminado rechazado.
- **Tarjetas:** solo últimos 4 dígitos persistidos; ni número ni CVV en logs o errores.
- **Roles:** servicio rechaza al actor sin permiso (además del middleware).
- **Soft delete:** consultas filtran `deletedAt: null`.

## Esquemas Zod

```ts
it("rechaza precios decimales", () => {
  expect(createBookSchema.safeParse(validInput({ priceCop: 19999.5 })).success).toBe(false);
});
```

Prueba lo que el negocio exige (entero, positivo, longitudes, uuid, coerción de query) con `safeParse`, y que los mensajes sean en español.

## Cobertura

Meta: ≥ 80% en el backend (umbral en `coverage.thresholds`), pero la cobertura mide líneas, no reglas. Primero cubre todas las RN; luego mira el reporte para huecos. El reporte requiere `@vitest/coverage-v8`, que **no está en la guía**: si falta, justifícaselo al usuario antes de instalarlo (CLAUDE.md raíz: dependencias solo las de la guía).

## Evita

- `any` sin comentario; casts para callar tipos (usa `vi.mocked` y fábricas tipadas).
- Snapshots de objetos grandes o de errores.
- `setTimeout`/`sleep` reales; tests que dependen del orden o de la hora actual.
- Mockear tanto que el test pase aunque la regla se rompa: si borras la RN del servicio y el test sigue verde, el test sobra.
- Tocar `.env` o la red.

## Referencia: integración (Supertest)

Viven en `tests/`, usan `request(app)` y la rama `test` de Neon (`.env.test`). Cubren el cableado: 401 sin token, 403 por rol (obligatorio desde el MVP 4), 400 por body inválido, 404, y el camino feliz. Las RN finas van en unitarias, no aquí.

## Cierre

- [ ] Cada RN y escenario Gherkin del servicio tiene su `it`.
- [ ] Casos de error comprueban código y que no hay efectos secundarios.
- [ ] Sin dependencia de reloj, red ni base real.
- [ ] `npm run lint`, `npm run typecheck`, `npm test` en verde.
