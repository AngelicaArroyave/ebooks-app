---
name: spec
description: Diseña el spec de una historia de usuario (HU) de ebooks-app siguiendo el método spec-driven. Parte de los docs del proyecto, pregunta solo lo que falta y guarda specs/HU-x.y-slug.md. Úsalo al empezar una HU grande o ambigua, antes de escribir código.
disable-model-invocation: true
argument-hint: 'HU a especificar, p. ej. "HU-1.3 crear libro" o solo "HU-1.3"'
allowed-tools: Read, Glob, Grep, Write, Edit, AskUserQuestion, Bash(ls:*), Bash(cat:*), Bash(date:*)
---

# /spec — Diseñador guiado de specs por HU

## Contexto de la sesión

Fecha de hoy (úsala en el encabezado del spec, nunca la adivines):
!`date +%F`

Specs que ya existen:
!`ls specs/ 2>/dev/null || echo "La carpeta specs/ aún no existe"`

---

Este skill produce el spec de **una HU**. **No escribes código aquí.** Ayudas a aclarar qué se va a construir, preguntas lo que los documentos no resuelven y guardas el spec en `specs/`.

## Filosofía

El spec es el contrato que guía la ejecución. Si es vago, el código improvisa. Por eso el flujo es **lento al definir y rápido al escribir**.

Aquí el spec **no repite** los documentos del proyecto: los referencia y los concreta. Los requisitos viven en `docs/`; el spec añade el plan de implementación, las decisiones y la verificación.

Lee `template.md` (en esta misma carpeta) para ver la estructura completa.

## Flujo

- Sigue las cuatro fases en orden. **No te saltes la Fase 2.** Si la persona quiere ir más rápido, recuérdale que un mal spec se paga después en código.
- Responde y escribe el spec **en español**. El código, nombres de tablas, variables y commits van en inglés; los textos de interfaz, en español.
- Un spec = una HU. Si el argumento abarca varias HU, propón un spec por HU.

### Fase 1 — Entender el contexto

Lee en este orden. Si un archivo no existe, dilo y sigue.

1. `CLAUDE.md` de la raíz y, según la HU, `backend/CLAUDE.md` y/o `frontend/CLAUDE.md`.
2. **La HU** en `docs/MVPs/MVP N - *.md`: historia, escenarios Gherkin y definición de terminado.
3. **Su fila en la sección 8** de `docs/Guia de configuracion del proyecto.md` (HU → tablas → endpoints). El esquema Prisma completo está en esa guía.
4. Las reglas de negocio (`RN-*`) que cite la HU, en `docs/Requerimientos v2.md`.
5. **`docs/Huecos y decisiones pendientes.md`**: busca los puntos que afecten a esta HU.
6. El listado de `specs/` de arriba. Si hay specs previos, lee los dos más recientes para copiar convenciones y redacción.

No uses `docs/Requerimientos para Alquiler.md` (versión 1, solo histórica).

Si `$ARGUMENTS` viene vacío, pide la HU (por ejemplo `HU-1.3`). Si la HU no existe en los MVP, dilo y detente.

Antes de preguntar, resume en pocas líneas lo que ya entendiste de la HU y de los docs, para que la persona corrija si algo está mal.

### Fase 2 — Aclarar con preguntas

**Los documentos ya responden mucho. No repreguntes alcance, reglas de negocio, modelo de datos ni escenarios que ya están escritos.** Pregunta solo lo que los docs no resuelven.

**Orden de prioridad:**

1. **Puntos pendientes que afectan la HU** (de `Huecos y decisiones pendientes.md`). Es obligatorio plantearlos antes de escribir el spec. Presenta cada uno con 2–4 opciones y tu recomendación (usa la opción recomendada en el documento si la hay).
2. **Contradicciones** entre documentos (por ejemplo MVP vs. guía vs. requerimientos). Señálalas y pregunta cuál manda.
3. **Vacíos propios de la HU**: lo que no aparece en ningún documento. Categorías a revisar:
   - Alcance: qué parte de la HU queda para otro spec.
   - Datos: tablas, campos o migraciones nuevas (incluye relaciones inversas en modelos existentes).
   - Integración: dependencia de otras HU; qué existente se modifica.
   - Estados y UX: caso feliz, error, estados intermedios, vista a 360 px.
   - Riesgos: qué puede romperse; seguridad (roles validados en el backend, secretos, precios en pesos enteros).
   - Credenciales o servicios externos: si la HU necesita una variable de entorno o integración, anótalo (nombre exacto, para qué, en qué archivo). El agente no los genera ni los lee.
   - Decisiones ya cerradas que no se reabren.

**Cómo preguntar:**

- Bloques de 3 a 5 preguntas, numeradas, concretas. Espera la respuesta antes del siguiente bloque.
- Ofrece 2–4 opciones y marca tu recomendación primero, con el porqué. Si existe `AskUserQuestion`, úsalo.
- Si algo merece su propio spec, dilo y propón dejarlo fuera.
- Si ya no queda nada por preguntar (los docs lo cubren todo), **no inventes preguntas**: dilo y pasa a la Fase 3.

**Cuándo parar:** cuando puedas responder sin suponer:

1. ¿Qué archivos aparecerán o cambiarán (backend, frontend, `schema.prisma`, migraciones, docs)?
2. ¿Cuál es el primer paso ejecutable y cuál el último?
3. ¿Cómo se verifica que está terminado (cada escenario Gherkin, cobertura ≥ 80 %)?

**Al resolver un punto de `Huecos y decisiones pendientes.md`**, actualiza ese archivo con la decisión (así lo exige el `CLAUDE.md` del proyecto). Edita solo ese punto y no toques el resto.

### Fase 3 — Escribir el spec

**Si ya puedes responder las tres preguntas sin suponer**, escribe el spec completo y pasa a la Fase 4. No pidas confirmación sección por sección ni muestres borrador antes: la persona revisa el archivo guardado.

**Solo si falta información** (respuesta vaga, Fase 2 recortada, una sección requeriría inventar), desarrolla las secciones **una por una**, mostrándola y esperando confirmación.

Orden del contenido (ver `template.md`):

1. **Encabezado**: estado, HU, dependencias, fecha, objetivo en una frase.
2. **Alcance**: qué entra y qué NO entra. No adelantes funcionalidad de MVP posteriores.
3. **Referencias**: HU, fila de la sección 8, RN-* y puntos de huecos resueltos.
4. **Modelo de datos**: tablas/campos reales con nombres de Prisma. Si no hay datos nuevos, dilo.
5. **API y pantallas**: endpoints (método, ruta, roles) y pantallas/componentes. Omite lo que no aplique.
6. **Plan de implementación**: pasos numerados, cada uno deja el sistema funcional. Sigue el orden del `CLAUDE.md`: esquema Zod → servicio con reglas → pruebas unitarias → controlador y ruta → prueba de integración → Swagger; luego hook de TanStack Query → página y componentes → prueba visual a 360 px.
7. **Criterios de aceptación**: lista booleana. **Cada escenario Gherkin de la HU es un criterio** (cítalo por su título), más lint, typecheck y cobertura ≥ 80 % en las carpetas tocadas.
8. **Decisiones tomadas y descartadas**, con justificación breve. Incluye las resueltas en Fase 2.
9. **Riesgos** (solo si aplican).
10. **Lo que NO entra** (refuerzo).

**Errores comunes a evitar:**

- Criterios no verificables ("que funcione bien").
- Pasos del plan que no están en el alcance.
- Inventar nombres de archivos o estructuras sin confirmar. Revisa el código existente con `Glob`/`Grep` antes de nombrar rutas.
- Contradecir `docs/Requerimientos v2.md` o las reglas "que no se negocian" del `CLAUDE.md`.
- Omitir la sección de decisiones.

### Fase 4 — Guardar el spec

1. Nombre del archivo: `specs/HU-x.y-slug.md`, donde `x.y` es el número de la HU tal como aparece en el MVP y `slug` va en kebab-case en inglés (por ejemplo `specs/HU-1.3-create-book.md`). **No uses numeración secuencial.**
2. Fecha: la del contexto de la sesión. Nunca escribas una fecha que no hayas leído ahí.
3. Escribe el archivo directamente, sin pedir permiso para ello ni para el nombre. Solo pregunta si el archivo ya existe.
4. Estado: `Borrador`. **Nunca `Aprobado`**: lo cambia la persona tras releerlo.
5. Si el encabezado lista dependencias (`**Depende de:** HU-1.2`), comprueba que exista su spec en `specs/`. Si no existe, dilo en lugar de dejar una referencia colgante (la HU puede estar hecha sin spec; en ese caso anótalo).
6. **Crea `specs/.spec-config.yml` solo si no existe.** Si existe, no lo toques:

   ```yaml
   # Configuración del flujo de specs
   #
   # AutoCreateBranch — controla si /spec-impl crea la rama de la HU.
   #   true  (por defecto) → /spec-impl crea y cambia a feature/HU-x.y-slug sin preguntar
   #   false               → /spec-impl pide confirmación [s/N] antes de crearla
   # Las ramas solo se crean al implementar. /spec nunca toca git.
   # Los commits no son configurables: el agente nunca los hace (los hace la persona usuaria).
   AutoCreateBranch: true
   ```

7. Confirma a la persona:
   - Ruta del archivo creado.
   - El spec está en `Borrador`; cámbialo a `Aprobado` tras releerlo.
   - Si creaste `.spec-config.yml`: existe y `AutoCreateBranch` es `true` (la rama se crea solo al implementar). Los commits siempre los hace la persona.
   - Si resolviste puntos de `Huecos y decisiones pendientes.md`, cuáles actualizaste.
   - Siguiente paso: tras aprobarlo, `/spec-impl HU-x.y`.
   - **Detente aquí.** No propongas implementar ni hagas nada más.

## Reglas duras

- **Nunca escribas código** en este comando. Solo el `.md` final y, si aplica, la actualización del archivo de huecos.
- **Nunca uses git** en este comando (ni ramas, ni commits). Las ramas se crean únicamente en `/spec-impl`.
- **Nunca propongas implementar** tras guardar el spec.
- **Nunca asumas decisiones** que la persona no confirmó ni que los docs no fijen.
- **No repreguntes en la Fase 3** lo respondido en la Fase 2 o ya escrito en los docs.
- Si la persona quiere saltarse la Fase 2, recuerda: "Las preguntas ahora ahorran horas después. ¿Seguro que quieres saltarlas?". Si insiste, respétalo y anótalo en Decisiones ("Definición rápida sin aclaración detallada"). Los puntos pendientes de huecos que afecten la HU **no** se saltan nunca (lo exige el `CLAUDE.md`).
- **Si la HU es demasiado grande** (no cabe en una frase, toca más de tres áreas o exige decisiones en cuatro o más dominios), propón dividirla en dos o más specs.
- No leas ni imprimas archivos `.env`; usa `.env.example`.

## Tono al preguntar

Directo y específico. Sin disculpas ni "si no te importa". Una pregunta por línea, numeradas. Ejemplo:

> Antes de escribir el modelo de datos necesito aclarar tres cosas:
>
> 1. **Punto 6 de huecos (`refresh_tokens`).** Aparece en MVP 1 y MVP 2. Recomendación: crearla en MVP 2, donde se usa.
> 2. **Imagen de portada.** ¿Se sube en esta HU o queda para otro spec? Recomendación: otro spec, para no mezclar Storage con el CRUD.
> 3. **Borrado.** ¿Lógico con `deleted_at`, como pide la guía?

## Argumentos

`$ARGUMENTS` es la **HU a especificar** (número y, opcionalmente, descripción). Úsalo como punto de partida de la Fase 1 y deriva el slug del objetivo en la Fase 4. Si llega solo un token como `HU-1.3`, tómalo como número de HU sin pedir confirmación.
