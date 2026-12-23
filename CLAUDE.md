# CLAUDE.md

Plataforma web para comprar y alquilar ebooks EPUB y leerlos en el navegador. Proyecto ficticio de aprendizaje y portafolio, desarrollado con buenas prácticas de producción. Todo con planes gratuitos.

Responde y documenta en español. El código, los nombres de variables, tablas y commits van en inglés, salvo los textos de interfaz, que van en español.

## Documentación (fuente de verdad)

Antes de implementar, lee lo que corresponda. No inventes requisitos que contradigan estos documentos.

- `docs/Requerimientos v2.md`: alcance, reglas de negocio (RN-*), modelo de datos y flujos. Es el documento vigente.
- `docs/Guia de configuracion del proyecto.md`: setup, esquema Prisma completo, despliegue y el mapa HU → tablas → endpoints (sección 8).
- `docs/MVPs/MVP N - *.md`: historias de usuario (HU) con criterios Gherkin y definición de terminado.
- `docs/Huecos y decisiones pendientes.md`: puntos abiertos. Antes de empezar una HU, revisa si tiene puntos pendientes allí. Si los tiene, plantea la decisión al usuario antes de escribir código y, al resolverla, actualiza ese archivo.
- `docs/design/MVPN/`: diseño aprobado (exportado de Claude Design) con HTML y capturas por pantalla. Fuente de verdad visual del frontend; antes de implementar una pantalla o componente, revisa su diseño allí. Si no cubre un estado o contradice un requerimiento, pregunta.
- `docs/Requerimientos para Alquiler.md`: versión 1, solo referencia histórica. No la uses para implementar.

## Estructura

Monorepo simple con dos proyectos independientes, cada uno con su `package.json` (sin workspaces).

- `backend/`: API Express + Prisma. Reglas propias en `backend/CLAUDE.md`.
- `frontend/`: React + Vite. Reglas propias en `frontend/CLAUDE.md`.
- `docs/`: documentación del proyecto.
- `.github/workflows/`: CI y tarea diaria.

## Cómo trabajar una historia de usuario

1. Una HU por rama: `feature/HU-x.y-nombre-corto`, creada desde `main`.
2. Lee la HU en su MVP, su fila en la sección 8 de la guía y los puntos pendientes que le correspondan.
3. Si necesita tablas nuevas, edita `schema.prisma` y crea la migración. Agrega también las relaciones inversas en los modelos existentes.
4. Backend: esquemas Zod, luego servicio con sus reglas, pruebas unitarias del servicio, controlador y ruta, prueba de integración y documentación en Swagger.
5. Frontend: hook de TanStack Query, página y componentes, y prueba visual a 360 px.
6. Verifica uno a uno los escenarios Gherkin de la HU. Cada escenario debe cumplirse o tener una prueba que lo cubra.
7. Antes de dar por terminada la HU, corre lint, typecheck y pruebas de las carpetas que tocaste.

No trabajes varias HU en la misma rama. No adelantes funcionalidad de MVP posteriores.

## Reglas que no se negocian

- **Secretos:** nunca en el código ni en commits. No leas ni imprimas archivos `.env`; usa `.env.example` como referencia. La clave `SUPABASE_SERVICE_ROLE_KEY` solo existe en el backend. Todo lo que empieza con `VITE_` es público.
- **Acceso a libros:** ningún camino otorga una licencia sin pago aprobado (desde el MVP 3), y el archivo EPUB solo se entrega con licencia vigente validada en cada solicitud.
- **Roles:** el control de acceso se valida siempre en el backend. El front solo oculta opciones.
- **Tarjetas:** nunca se guarda el número completo, solo los últimos 4 dígitos.
- **Precios:** pesos colombianos enteros, sin decimales. La orden guarda una copia del precio al crearse.
- **Respuestas de autenticación:** mensajes genéricos que no revelen si una cuenta existe.
- **TypeScript estricto** en todo el proyecto. Sin `any` salvo justificación en un comentario.
- **Dependencias:** solo las listadas en la guía. Si necesitas otra, justifícala al usuario antes de instalarla.
- **Costo cero:** no propongas servicios de pago.
- **Git:** el agente no hace commits ni push, ni crea PR. Solo puede crear la rama de la HU (`feature/HU-x.y-nombre-corto`, desde `main`) cuando se ejecuta `/spec-impl`; en cualquier otro caso no crea ramas. Deja los cambios sin confirmar en el árbol de trabajo; la persona usuaria hace los commits. Si ayuda, sugiere el mensaje de commit (convención abajo) en el resumen final.
- **Integraciones y credenciales:** si una tarea requiere una integración, token, clave o variable de entorno de algún servicio, el agente no los genera ni los lee. Avisa a la persona usuaria qué servicio, qué variable (nombre exacto), para qué sirve y en qué archivo de entorno va (`backend/.env`, `frontend/.env`, o variables de Render/Vercel). Agrega la variable a `.env.example` con un valor de ejemplo y espera a que la persona la configure antes de seguir con lo que dependa de ella.
- **Cobertura de pruebas:** mínimo 80% en backend y en frontend (líneas, funciones, ramas y sentencias). Configura el umbral en Vitest (`coverage.thresholds`) para que falle por debajo. Antes de dar por terminada una HU, corre las pruebas con cobertura en las carpetas tocadas y confirma que cumplen.

## Convenciones

- Base de datos: `snake_case`, claves `uuid`, `created_at` y `updated_at` en todas las tablas, `deleted_at` donde se pide borrado lógico. En el código Prisma se usa `camelCase` con `@map`.
- API REST sin prefijo en el servidor; el front llama a `/api/...` y el proxy (Vite en local, Vercel en producción) quita el prefijo.
- Commits (los hace la persona usuaria, no el agente) pequeños y atómicos, en inglés, con prefijo convencional (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) y la HU en el mensaje, por ejemplo `feat(HU-1.3): create book endpoint`.
- Sigue el estilo del código existente. No refactorices fuera del alcance de la HU.
- Un comentario solo cuando explica un porqué que el código no dice.

## Despliegue

Frontend en Vercel (raíz `frontend`), backend en Render (raíz `backend`), base de datos en Neon y archivos en Supabase Storage. Todo en la región de Estados Unidos este. Detalles en la sección 7 de la guía.

## Cuándo preguntar al usuario

Pregunta antes de actuar si:

- un punto de `docs/Huecos y decisiones pendientes.md` aplica a la HU en curso;
- un documento se contradice con otro;
- vas a borrar datos, cambiar migraciones ya aplicadas o tocar el despliegue.

En el resto de casos, aplica la opción recomendada en los documentos y avisa en el resumen final.
