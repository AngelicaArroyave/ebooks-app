# Huecos e inconsistencias por resolver

Dec 19, 2026 · @Angelica

Hallazgos del análisis de *Requerimientos v2*, la *Guía de configuración* y los documentos de los MVP. Cada punto indica en qué historia de usuario (HU) debe resolverse. Antes de empezar una HU, revisar si tiene puntos aquí y decidir. Al resolver un punto, cambiar su estado a "Resuelto" y anotar la decisión.

Estados: **Pendiente**, **Resuelto**.

## Resumen

| # | Tema | Resolver en | Estado |
| --- | --- | --- | --- |
| 1 | Estado de la licencia al comprar con alquiler vigente | HU-2.7 | Pendiente |
| 2 | Pago pendiente (tarjeta 0005) y Render en reposo | HU-3.2 / HU-3.3 | Pendiente |
| 3 | Resend sin dominio solo envía al correo propio | HU-2.1 (antes de iniciar el MVP 2) | Pendiente |
| 4 | Usuario bloqueado o con cuenta eliminada frente a sus licencias | HU-4.2 y HU-2.6 | Pendiente |
| 5 | "El archivo no se puede descargar" es más fuerte que la realidad | HU-2.9 | Pendiente |
| 6 | `refresh_tokens` aparece en MVP 1 y en MVP 2 | HU-1.1 | Pendiente |
| 7 | Esquema Prisma incremental y relaciones de `User` | HU-1.1 (migración `init_catalog`) | Pendiente |
| 8 | Nombre del archivo de configuración de Prisma 7 | Configuración inicial | Resuelto |
| 9 | Cobertura 60% frente a 80% de la v1, y exactitud del cron | Configuración inicial / HU-2.10 | Parcial (cobertura resuelta, cron pendiente) |
| 10 | Número de comprobante con `autoincrement` puede tener huecos | HU-3.5 | Pendiente |

## Detalle

### 1. Estado de la licencia al comprar con alquiler vigente

**Dónde:** RN-LIC-05, HU-2.7, enum `LicenseStatus`.

**Problema:** RN-LIC-05 dice que al comprar con un alquiler vigente "el alquiler se cierra y queda la licencia permanente". El enum solo tiene `ACTIVE`, `EXPIRED` y `REVOKED`, sin un estado de cierre o reemplazo. Además, el índice único `licenses_one_active_per_user_book` permite una sola licencia `ACTIVE` por usuario y libro, así que la nueva no puede crearse mientras la vieja siga activa.

**Opciones:**

- Convertir la misma licencia: cambiar `type` a `PURCHASE` y poner `expires_at` en nulo. Una sola fila y sin estado nuevo, pero se pierde el historial del alquiler (las órdenes sí lo conservan).
- Cerrar la vieja y crear una nueva: agregar un valor `REPLACED` al enum, o usar `EXPIRED`, dentro de una transacción.

**Recomendación:** convertir la misma licencia. Es más simple y el historial queda en `orders`.

### 2. Pago pendiente (tarjeta 0005) y Render en reposo

**Dónde:** RN-PAG-02, HU-3.2, HU-3.3.

**Problema:** la tarjeta 0005 debe quedar pendiente unos segundos y luego aprobarse. Un `setTimeout` en el proceso se pierde si Render duerme la instancia o la reinicia, y el pago quedaría pendiente para siempre.

**Opciones:**

- Guardar `process_after` en el pago y que el endpoint de consulta (`GET /payments/:id`) lo complete cuando ya pasó el tiempo.
- Resolverlo en la tarea diaria, con el riesgo de esperar hasta un día.

**Recomendación:** resolverlo al consultar el estado. Funciona sin procesos en segundo plano y el front ya hace polling.

**Relacionado:** el webhook interno lo envía el propio backend a sí mismo. Definir quién firma y con qué secreto (`PAYMENT_WEBHOOK_SECRET`), y cómo llega la llamada a la propia instancia.

### 3. Resend sin dominio solo envía al correo propio

**Dónde:** Guía 3.3, HU-2.1, HU-2.2, HU-2.5.

**Problema:** sin dominio verificado, Resend solo envía desde `onboarding@resend.dev` y únicamente a la cuenta del titular. Cualquier tercero que se registre no recibirá el código, y la demo con otras personas falla.

**Opciones:**

- Verificar un dominio propio.
- Usar Brevo con remitente individual verificado.
- Para la demo, mostrar el código en la respuesta cuando `NODE_ENV` no sea producción, o con una bandera `DEMO_MODE`.

**Decidir antes de empezar el MVP 2.**

### 4. Usuario bloqueado o con cuenta eliminada frente a sus licencias

**Dónde:** RN-CTA-01, RN-CTA-02, HU-4.2, HU-2.6.

**Problema:** el documento dice que un usuario bloqueado no puede iniciar sesión, pero no aclara qué pasa con una sesión ya abierta ni con el enlace firmado vigente. Para la eliminación de cuenta no se dice qué ocurre con sus licencias activas.

**Propuesta:**

- Al bloquear, revocar los refresh tokens (ya está en HU-4.2) y validar `status = ACTIVE` en el middleware `auth` en cada petición, para que el access token de 15 min no siga sirviendo.
- Al eliminar la cuenta, dejar las licencias como están (el usuario ya no puede entrar) y anonimizar solo datos personales. Documentar que no hay reembolso.

### 5. "El archivo no se puede descargar" es más fuerte que la realidad

**Dónde:** RF-LEC-03, HU-2.9.

**Problema:** el enlace firmado de 5 minutos sí permite bajar el EPUB completo mientras dure. No hay DRM (está fuera de alcance).

**Propuesta:** reescribir el requerimiento como "el archivo no es accesible públicamente ni sin licencia vigente; los enlaces firmados caducan en 5 minutos". Dejar claro que la protección no impide la copia por parte de un usuario con licencia.

### 6. `refresh_tokens` aparece en MVP 1 y en MVP 2

**Dónde:** Guía 6.3 (MVP 1) frente a la lista de migraciones del MVP 2.

**Problema:** el login de admin (HU-1.1) ya necesita `refresh_tokens`. El documento del MVP 2 la vuelve a listar en sus migraciones.

**Acción:** mantener la tabla en el MVP 1 y quitarla de las tareas técnicas del MVP 2.

### 7. Esquema Prisma incremental y relaciones de `User`

**Dónde:** Guía 6 y 6.3.

**Problema:** el esquema completo muestra `User` con relaciones hacia `Order`, `License`, `ReadingProgress` y `AuditLog`. Si el MVP 1 solo migra algunos modelos, esas relaciones no pueden existir todavía, porque Prisma no valida un esquema con relaciones a modelos ausentes.

**Acción:** en cada MVP, agregar los modelos y también sus campos de relación inversa en `User` y `Book`. El esquema de la guía es el estado final, no el de cada migración.

### 8. Nombre del archivo de configuración de Prisma 7

**Dónde:** Guía 4.4.

**Problema:** la guía dice `prisma7.config.ts` "en Prisma 7.10+". El nombre estándar documentado es `prisma.config.ts`. No pude comprobar la versión mencionada.

**Acción:** al montar el backend, verificar el nombre en la documentación oficial de Prisma 7 y corregir la guía.

**Decisión (Dec 22, 2026):** el archivo se llama `prisma.config.ts`. Guía 4.4 corregida.

### 9. Cobertura 60% frente a 80% de la v1, y exactitud del cron

**Dónde:** RNF-08, RF-SIS-01.

**Observaciones:**

- La cobertura mínima bajó de 80% (v1) a 60% (v2). **Decisión (Dec 22, 2026):** vale 80% en backend y frontend (líneas, funciones, ramas y sentencias), como dice el `CLAUDE.md` raíz. Actualizados RNF-08, MVP 2, MVP 3 y los skills de backend.
- Los workflows programados de GitHub Actions pueden retrasarse varios minutos, a veces más en horas de carga. "8:00 a.m." es aproximado. No afecta el acceso, porque este se valida en cada petición (RN-LIC-06), pero conviene que el aviso "vence mañana" no dependa de la hora exacta.

### 10. Número de comprobante con `autoincrement` puede tener huecos

**Dónde:** RN-COM-01, modelo `Receipt`.

**Problema:** una secuencia de PostgreSQL no se revierte si la transacción falla, así que pueden quedar huecos (CP-000004, luego CP-000006). RN-COM-01 pide "número consecutivo único".

**Propuesta:** para un proyecto ficticio es aceptable. Si se quiere consecutivo estricto, usar una tabla contador con bloqueo de fila dentro de la transacción de aprobación. Anotar la decisión en la HU-3.5.
