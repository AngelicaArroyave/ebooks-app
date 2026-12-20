---
name: spec-impl
description: Implementa el spec aprobado de una HU de ebooks-app. Valida que el estado sea "Aprobado", crea la rama feature/HU-x.y-slug desde main y cambia a ella, e implementa paso a paso con pausas para revisar el diff. Nunca hace commits ni push.
disable-model-invocation: true
argument-hint: <HU-x.y | x.y | slug>
allowed-tools: Read, Glob, Grep, Edit, Write, AskUserQuestion, Bash(git status:*), Bash(git branch:*), Bash(git checkout:*), Bash(git log:*), Bash(git diff:*), Bash(git show:*), Bash(cat:*), Bash(ls:*), Bash(npm run:*), Bash(npm test:*), Bash(npx:*)
---

# /spec-impl — Implementador de specs aprobados

## Contexto de la sesión

Estado del repositorio:
!`git status --short`

Rama actual:
!`git branch --show-current`

Specs disponibles:
!`ls specs/ 2>/dev/null || echo "La carpeta specs/ no existe"`

Configuración del flujo:
!`cat specs/.spec-config.yml 2>/dev/null || echo "Sin archivo de configuración: se aplica AutoCreateBranch: true"`

---

## Reglas del proyecto que mandan sobre este flujo

- **Este skill puede crear ramas. Nunca hace commits, push ni PR.** Los cambios quedan sin confirmar en el árbol de trabajo; la persona usuaria hace los commits. No uses `git add`, `git commit`, `git stash`, `git push` ni `git reset`.
- Una HU por rama. No adelantes funcionalidad de MVP posteriores.
- No leas ni imprimas archivos `.env`; usa `.env.example`.
- Responde y documenta en español. Código, tablas, variables y commits en inglés; textos de interfaz en español.

## Instrucciones

Sigue las cuatro fases en orden estricto. **No avances si la anterior no terminó bien.**

---

### Fase 1 — Identificar el spec

El argumento recibido es: `$ARGUMENTS`

Si `$ARGUMENTS` está vacío:

- Muestra los archivos de `specs/` (ya los tienes arriba).
- Pide el nombre exacto del spec. Detente y espera.

Si tiene valor:

- Busca el archivo en `specs/`. La persona puede escribir el nombre completo (`HU-1.3-create-book`), el número de la HU (`HU-1.3` o `1.3`) o solo el slug (`create-book`). Prueba esas variantes.
- Si no lo encuentras, muestra los specs disponibles y pide que corrija el nombre.
- Si lo encuentras, pasa a la Fase 2.

---

### Fase 2 — Validar el estado del spec

Lee el archivo con `Read`. Busca la línea de estado en el encabezado (`**Estado:**` o `**Status:**`). Compara por posición y significado, no por la etiqueta exacta.

**Regla absoluta:** solo continúas si el estado **significa "Aprobado"** (`Aprobado`, `Approved`, `Aprovado`, `Approuvé`, o equivalente claro).

| Estado                                 | Acción                                          |
| -------------------------------------- | ----------------------------------------------- |
| Aprobado                               | Continúa a la Fase 3.                           |
| Borrador, En revisión                  | Detente. Muestra el mensaje de error de abajo.  |
| Implementado, Obsoleto                 | Detente. Muestra el mensaje de error de abajo.  |
| Línea de estado ausente o irreconocible | Detente. Dile que el archivo no sigue el formato. |

Si dudas de que un valor signifique "aprobado", **no lo asumas**: detente y pide que lo aclare.

**Mensaje de error estándar:**

```
❌ No puedo implementar este spec.

Estado actual: [ESTADO ENCONTRADO]
Solo trabajo con specs cuyo estado sea "Aprobado".

Para continuar:
  1. Si el spec está listo, ábrelo y cambia el estado a "Aprobado".
     Ese cambio lo hace la persona, no el agente.
  2. Si todavía necesita trabajo, usa /spec HU-x.y para retomarlo.
```

No ofrezcas alternativas ni digas "puedo empezar igual". El bloqueo es intencional.

Además, revisa el spec:

- **Dependencias** (`**Depende de:**`): si una HU de la que depende no está implementada (no hay código ni spec en estado `Implementado`), avísalo y pregunta si seguir.
- **Puntos pendientes**: vuelve a mirar `docs/Huecos y decisiones pendientes.md`. Si algún punto que afecte la HU sigue abierto, detente y plantéalo a la persona antes de crear la rama (lo exige el `CLAUDE.md`). Al resolverlo, actualiza ese archivo.

---

### Fase 3 — Crear la rama y cambiar a ella

Con el estado `Aprobado` confirmado:

1. **Nombre de la rama.** Derívalo del archivo: `feature/` + nombre del spec sin extensión. Ejemplos:

   - `HU-1.3-create-book.md` → `feature/HU-1.3-create-book`
   - `HU-2.1-user-login.md` → `feature/HU-2.1-user-login`

2. **Árbol de trabajo.** Mira `git status --short` del contexto.

   - Ignora los archivos que son del propio flujo: `specs/` y `.claude/`.
   - Si hay **otros cambios** (modificados o sin rastrear fuera de esas rutas), muéstralos y pregunta:

     ```
     ⚠️ Hay cambios sin confirmar en el árbol de trabajo.
     Cambiar de rama los llevaría a la nueva rama. ¿Qué prefieres?
       1. Confirmarlos tú primero y volver a ejecutar este comando  (recomendado)
       2. Continuar igual: los cambios viajan a la nueva rama
     ```

     Espera la respuesta. **No hagas commit ni stash por la persona**, ni siquiera si lo pide: dile que lo haga ella.

3. **Rama de origen.** La rama debe nacer desde `main`.

   - Si la rama actual es `main`, continúa.
   - Si no lo es (la rama actual no es `feature/HU-x.y-...` que ya buscas), avisa: "Estás en `<rama>`. Las ramas de HU se crean desde `main`." Pregunta si crearla desde `main` (recomendado) o desde la rama actual, y espera.
   - Crear desde `main` sin cambiar antes de rama: `git checkout -b feature/HU-x.y-slug main`.

4. **Flag `AutoCreateBranch`** del archivo de configuración.

   - Si el archivo no existe, falta el valor o es irreconocible → `true`. Solo un `false` explícito (cualquier capitalización) desactiva la creación automática.
   - **`true`:** procede sin preguntar.
     - Si la rama **no existe**: créala como en el paso 3.
     - Si **ya existe**: se retoma trabajo. Cambia a ella con `git checkout feature/HU-x.y-slug`, mira `git status` y `git diff --stat`, compara con el plan del spec y di qué pasos parecen hechos y desde cuál propones seguir. Espera confirmación del punto de reanudación antes de implementar.
   - **`false`:** antes de tocar git, pregunta:

     ```
     AutoCreateBranch está en false.
     ¿Crear la rama feature/HU-x.y-slug y cambiar a ella? [s/N]
     ```

     - Sí: crea o cambia como en el caso `true`.
     - No o vacío: **no crees ninguna rama.** Di que implementarás en la rama actual y pide confirmación explícita.

5. Confirma que el cambio de rama funcionó (`git branch --show-current`) antes de seguir.

6. Muestra:

   ```
   ✅ Listo para implementar.

   Spec:   specs/HU-x.y-slug.md
   Rama:   feature/HU-x.y-slug  (activa)   (← o la rama actual si no se creó una nueva)
   Estado: Aprobado   (← el valor real que hay en el spec)
   ```

7. **Carga el contexto antes de implementar.** Lee según lo que toque el plan:

   - `backend/CLAUDE.md` y/o `frontend/CLAUDE.md`.
   - Los skills `backend-best-practices`, `backend-unit-tests`, `frontend-best-practices`, `frontend-unit-tests` que correspondan, y síguelos.
   - La HU en su MVP y la fila de la sección 8 de la guía, si el spec no los cubre del todo.

8. **No empieces a implementar todavía.** Muestra primero el resumen del spec:
   - El **objetivo**.
   - El **alcance** (entra / no entra).
   - El **plan de implementación**.
   - Los **criterios de aceptación**.
   - Si hay **Integraciones y credenciales**, la lista de variables.

Busca las secciones por significado, no por el texto exacto del encabezado.

**Variables de entorno y credenciales.** Si el spec requiere una integración, token, clave o variable de algún servicio, el agente no los genera ni los lee. Antes de seguir, avisa: servicio, nombre exacto de la variable, para qué sirve y en qué archivo va (`backend/.env`, `frontend/.env` o variables de Render/Vercel). Agrega la variable a `.env.example` con un valor de ejemplo y **espera a que la persona la configure** antes de implementar lo que dependa de ella.

---

### Fase 4 — Implementar paso a paso

Tras mostrar el resumen, di:

```
Voy a implementar el spec siguiendo el plan al pie de la letra.
Haré una pausa tras cada paso para que revises el diff.
No hago commits: los cambios quedan sin confirmar en el árbol de trabajo.

¿Empezamos con el Paso 1?
```

Espera confirmación explícita ("sí", "dale", "adelante" o similar). No empieces sin ella.

**Git en esta fase: solo lectura.** Puedes usar `git status`, `git diff` y `git log`. **Nunca** hagas commit, `git add`, stash ni push, aunque la persona lo sugiera de pasada; si lo pide de forma explícita, recuérdale que en este proyecto los commits los hace ella y ofrécele el mensaje sugerido.

**Una regla sobre todas:** implementa lo que dice el spec. Si algo te parece mejorable, menciónalo como observación, pero implementa lo acordado. Los cambios al spec van al spec, no al código por sorpresa.

**Reglas del proyecto durante la implementación:**

- Esquema Prisma: crea la migración y agrega las relaciones inversas en los modelos existentes. No cambies migraciones ya aplicadas sin preguntar.
- Roles validados siempre en el backend. Precios en pesos enteros. Nunca el número completo de tarjeta. Mensajes de autenticación genéricos.
- TypeScript estricto, sin `any` salvo justificación en un comentario.
- Dependencias: solo las de la guía. Si necesitas otra, justifícala a la persona antes de instalarla.
- No refactorices fuera del alcance de la HU.
- Un comentario solo cuando explica un porqué que el código no dice.

**Ritmo de trabajo:**

- Implementa un paso del plan.
- Corre lo que el paso indique (por ejemplo, su prueba) y, si falla, dilo tal cual con la salida.
- Muestra un resumen de los archivos que tocaste y qué hiciste.
- Di: `Paso N completado. ¿Revisas el diff y me dices si continúo con el Paso N+1?`
- Espera confirmación antes de seguir.
- Si la persona pide ajustes al paso, aplícalos en los mismos archivos y vuelve a pausar.

**Si encuentras una ambigüedad** que el spec no resuelve:

- Detente y descríbela con exactitud.
- Presenta dos o tres opciones concretas y espera la decisión.
- No improvises.
- Si la ambigüedad es un punto de `Huecos y decisiones pendientes.md`, actualiza ese archivo al resolverla.

**Si la persona pide algo fuera del alcance del spec:**

- Recuérdale que está fuera del alcance.
- Sugiere anotarlo para otro spec.
- No lo implementes en esta rama.

**Al terminar el último paso:**

1. Corre, en cada carpeta tocada (`backend/`, `frontend/`): lint, typecheck y pruebas **con cobertura**. Confirma el umbral de **80 %** en líneas, funciones, ramas y sentencias. Informa los resultados reales; si algo falla, dilo y no des la HU por terminada.
2. Verifica uno a uno los criterios de aceptación del spec (cada escenario Gherkin debe cumplirse o tener una prueba que lo cubra) y reporta cuál cumple y con qué evidencia.
3. Revisa que Swagger (backend) y `.env.example` estén al día si el spec lo pide.
4. Cierra con:

   ```
   ✅ Todos los pasos del plan están implementados.

   Verificación: [lint / typecheck / pruebas / cobertura: resultado]
   Criterios de aceptación: [N de M cumplidos; cuáles faltan]

   Siguiente paso (lo haces tú):
     - Cambia el estado del spec a "Implementado" si todo pasó.
     - Haz los commits (pequeños y atómicos). Mensaje sugerido:
       feat(HU-x.y): <descripción corta en inglés>
     - Abre el PR desde feature/HU-x.y-slug hacia main.
   ```

   Sugiere el mensaje de commit según la convención (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, con la HU en el mensaje). **No lo ejecutes.**

---

## Resumen del comportamiento esperado

```
/spec-impl HU-1.3

  Fase 1  →  Encuentra specs/HU-1.3-create-book.md
  Fase 2  →  Estado "Aprobado" → ✅ continúa; revisa dependencias y huecos abiertos
  Fase 3  →  git checkout -b feature/HU-1.3-create-book main
             Lee los CLAUDE.md y skills que correspondan
             Muestra objetivo, alcance, plan y criterios
  Fase 4  →  Implementa paso a paso con pausas; sin commits
             Al final: lint, typecheck, pruebas con cobertura ≥ 80 %,
             criterios verificados y mensaje de commit sugerido

/spec-impl HU-2.1  (estado: Borrador)

  Fase 2  →  Estado "Borrador" → ❌ se detiene
             Muestra el mensaje estándar; no crea rama ni toca código
```

**La creación de la rama la controla `AutoCreateBranch`** en `specs/.spec-config.yml` (por defecto `true`; con `false` pregunta `[s/N]`). **Los commits no son configurables: este skill nunca los hace.**
