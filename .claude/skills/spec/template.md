# Plantilla de spec por HU

Referencia que consulta el skill `/spec`. Cada sección indica su propósito y un ejemplo mínimo. **No se copia al pie de la letra**: es la forma que debe respetar el spec.

El spec **referencia** los documentos de `docs/` y no repite su contenido. Los requisitos y las reglas de negocio viven allí.

---

## Encabezado

Metadatos en bloque de cita (sin tablas):

```markdown
# SPEC HU-1.3 — Título corto y descriptivo

> **Estado:** Borrador
> **HU:** HU-1.3 (MVP 1 - Catalogo)
> **Depende de:** HU-1.2
> **Fecha:** AAAA-MM-DD
> **Objetivo:** Una sola frase. Si necesitas dos, la HU es demasiado grande.
```

**Estados válidos:** `Borrador`, `En revisión`, `Aprobado`, `Implementado`, `Obsoleto`.

**Regla del objetivo:** una frase que se lee en 5 segundos. Si no cabe, divide la HU.

---

## Referencias

Dónde está el requisito. Evita copiar lo que ya dicen los docs.

```markdown
## Referencias

- HU: `docs/MVPs/MVP 1 - Catalogo.md`, HU-1.3.
- Mapa HU → tablas → endpoints: sección 8 de `docs/Guia de configuracion del proyecto.md`.
- Reglas de negocio: RN-04, RN-07 (`docs/Requerimientos v2.md`).
- Puntos de `docs/Huecos y decisiones pendientes.md` resueltos: #6 (ver Decisiones).
```

---

## Por qué existe este spec (opcional)

Solo si hay decisiones no obvias o se rompe un patrón del proyecto. Explica el **porqué**, no el qué. En specs simples, omítela.

---

## Alcance

Dos sub-bloques. **Ambos obligatorios.**

```markdown
## Alcance

**Entra:**

- Endpoint `POST /books` solo para rol admin.
- Formulario de creación en el panel.

**No entra (para otros specs):**

- Subida de portada a Supabase Storage.
- Edición y borrado de libros.
```

El "no entra" recoge lo que salió en la conversación pero se difiere. Sin ese registro, durante la implementación habrá tentación de colarlo. No adelantes funcionalidad de MVP posteriores.

---

## Modelo de datos

Estructuras reales, con los nombres del esquema Prisma (`camelCase` con `@map` a `snake_case`).

```markdown
## Modelo de datos

\`\`\`prisma
model Book {
id String @id @default(uuid()) @db.Uuid
title String
priceCop Int @map("price_cop")
createdAt DateTime @default(now()) @map("created_at")
updatedAt DateTime @updatedAt @map("updated_at")
deletedAt DateTime? @map("deleted_at")

@@map("books")
}
\`\`\`

- Migración: `add_books_table`.
- Relaciones inversas a agregar en: `Author`.
- Precios en pesos colombianos enteros.
```

Si no hay datos nuevos, escríbelo: _"Este spec no introduce tablas nuevas. Reutiliza el modelo de HU-1.2."_

---

## API y pantallas (si aplica)

```markdown
## API y pantallas

| Método | Ruta     | Rol   | Descripción     |
| ------ | -------- | ----- | --------------- |
| POST   | `/books` | admin | Crea un libro.  |

Frontend (llama a `/api/books`):

- Página `src/pages/admin/BookCreatePage.tsx`.
- Hook `src/hooks/useCreateBook.ts`.
```

El control de acceso se valida siempre en el backend; el front solo oculta opciones. Nombra archivos solo si existen o si la persona los confirmó.

---

## Plan de implementación

Pasos numerados. Cada paso deja el sistema **funcional y ejecutable**. Orden base del proyecto:

1. Esquema Prisma y migración (si hay tablas nuevas).
2. Esquemas Zod.
3. Servicio con sus reglas + pruebas unitarias.
4. Controlador y ruta + prueba de integración.
5. Documentación Swagger.
6. Hook de TanStack Query.
7. Página y componentes + prueba visual a 360 px.

```markdown
## Plan de implementación

1. Agregar el modelo `Book` a `schema.prisma` y crear la migración. Prueba: `prisma migrate dev` sin errores.
2. Crear `book.schemas.ts` con Zod. Prueba: pruebas del esquema en verde.
3. ...
```

**Reglas:**

- Cada paso se puede confirmar solo.
- Si un paso pasa de 30–50 líneas de código, divídelo.
- El último paso **no** es "probar todo": eso son los criterios de aceptación.

---

## Criterios de aceptación

Lista booleana. Cada ítem se verifica con sí o no. **Cada escenario Gherkin de la HU es un criterio**, citado por su título.

```markdown
## Criterios de aceptación

- [ ] Escenario "Crear un libro con datos válidos": responde 201 y el libro aparece en el catálogo.
- [ ] Escenario "Crear un libro sin título": responde 400 con el mensaje de validación.
- [ ] Un usuario sin rol admin recibe 403 en `POST /books`.
- [ ] Lint, typecheck y pruebas pasan en `backend/` y `frontend/`.
- [ ] Cobertura ≥ 80 % (líneas, funciones, ramas y sentencias) en las carpetas tocadas.
```

**Antipatrones:**

- ❌ "Que funcione bien." No es verificable.
- ❌ "Buena UX." Es subjetivo.
- ❌ "Sin bugs." No es operativo.
- ✅ "Un usuario sin rol admin recibe 403 en `POST /books`." Verificable y booleano.

---

## Decisiones tomadas y descartadas

La sección con más valor a largo plazo. Registra **lo que consideraste**, no solo lo que elegiste. Incluye las resoluciones de `Huecos y decisiones pendientes.md`.

```markdown
## Decisiones

- **Sí:** crear `refresh_tokens` en MVP 2, donde se usa (hueco #6). Evita una tabla sin uso en MVP 1.
- **No:** crearla en MVP 1. Adelanta funcionalidad de un MVP posterior.
```

Cada decisión lleva una razón breve.

---

## Riesgos (opcional)

Solo si hay riesgos no obvios.

```markdown
## Riesgos

| Riesgo                                | Mitigación                                           |
| ------------------------------------- | ---------------------------------------------------- |
| Render en reposo tarda en responder   | Mensaje de carga en el front; reintento del hook.    |
```

En specs pequeños, omítela.

---

## Integraciones y credenciales (solo si aplica)

Si la HU requiere un servicio, token o variable de entorno, indícalo. El agente no los genera ni los lee.

```markdown
## Integraciones y credenciales

- Servicio: Resend. Variable: `RESEND_API_KEY`. Sirve para enviar el comprobante. Va en `backend/.env` y en Render.
- Agregar la variable a `.env.example` con un valor de ejemplo.
```

---

## Sección final — Lo que NO entra (refuerzo)

Repite al final lo que **no** se hará. La repetición es deliberada: sirve a quien lea solo las últimas líneas.

```markdown
## Lo que **no** entra en este spec

- Subida de portadas.
- Edición y borrado de libros.

Cada uno, si llega, va en su propio spec.
```

---

## Reglas globales del documento

- **Una frase por idea.** Si una frase tiene dos comas y un punto y coma, pártela.
- **Nombres concretos.** Si dices "el servicio de libros", escribe `backend/src/modules/books/book.service.ts` (verifica la ruta real). Si dices "una variable", da el nombre exacto.
- **Sin TODO.** Un TODO significa que no se tomó la decisión. Tómala o anótala como decisión pendiente con su razón.
- **Sin código largo.** El spec describe; el código viene después. Fragmentos cortos para ilustrar estructuras de datos sí; funciones completas no.
- **Markdown estándar.** Debe verse bien en GitHub.
- **Idioma:** el spec va en español; el código, tablas, variables y commits en inglés; los textos de interfaz en español.
