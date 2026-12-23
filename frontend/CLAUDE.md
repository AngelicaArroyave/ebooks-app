# CLAUDE.md (frontend)

Web de clientes y panel de administración. Complementa el `CLAUDE.md` de la raíz; lo que no se repite aquí se hereda de él.

## Stack

React 19, Vite, TypeScript estricto, Tailwind CSS 4, React Router 7, TanStack Query 5, React Hook Form con Zod (`@hookform/resolvers`), `react-reader` (epub.js) para el lector, `@sentry/react` y, desde el MVP 4, Recharts.

## Comandos

```bash
npm run dev       # servidor de desarrollo (puerto 5173)
npm run build     # tsc -b && vite build
npm run lint
npm run preview
```

Antes de cerrar una HU deben pasar `lint` y `build` (que incluye la revisión de tipos).

## Comunicación con el API

- Todas las llamadas van a `/api/...` a través de `src/lib/api.ts`. En local, Vite redirige al backend en `localhost:3000`; en producción lo hace Vercel con `vercel.json`. Así el front y el API comparten dominio y la cookie del refresh token funciona también en Safari.
- `api.ts` adjunta el access token, renueva con `POST /auth/refresh` ante un 401 y reintenta una vez, y convierte los errores del API en errores tipados.
- No guardes el access token en `localStorage`. Vive en memoria; la sesión se recupera con el refresh token al recargar.
- El backend puede tardar hasta un minuto en responder la primera petición (plan gratuito de Render). Cuando una petición tarda más de unos segundos, muestra el mensaje "Cargando, el servidor está despertando".
- Los tipos de las respuestas se definen en el front. No importes código del backend.

## Estructura

```text
src/
├── main.tsx            monta la app, Sentry y QueryClient
├── app/                router.tsx y providers.tsx
├── lib/                api.ts, format.ts (COP y fechas)
├── styles/theme.css    tokens del design system (@theme de Tailwind 4)
├── components/ui/      design system (atomic design), se importa desde "@/components/ui"
│   ├── atoms/          Button, Input, Badge, Spinner, Label, Icon
│   ├── molecules/      FormField, BookCard, Pagination, Alert, StatusTag
│   └── organisms/      DataTable, Modal, ConfirmDialog, BookGrid, Toast
├── components/layout/  PublicLayout, AdminLayout, ProtectedRoute (plantillas)
└── features/           auth, catalog, library, reader, checkout, account, admin
```

Reglas del design system (HU-1.0):

- Un átomo no importa de moléculas ni organismos; una molécula solo de átomos; un organismo de ambos.
- `components/ui/` solo recibe props: no llama al API ni usa hooks de TanStack Query.
- Lo que conoce el dominio (libros, órdenes, licencias) y trae sus propios datos va en `features/`.
- Cada componente vive junto a su prueba: `Button.tsx` y `Button.test.tsx`.

Cada carpeta de `features/` contiene sus páginas, componentes, hooks de TanStack Query (`useBooks`, `useCreateBook`) y los esquemas Zod de sus formularios. Las rutas por MVP están en la sección 5.6 de la guía.

## Convenciones

- Los datos del servidor se manejan con TanStack Query; no los copies a un estado global. Invalida las consultas afectadas tras cada mutación.
- Formularios con React Hook Form y Zod, mostrando el error junto al campo.
- Rutas protegidas con `ProtectedRoute`, que además valida el rol. Es solo experiencia de usuario: la seguridad real la valida el backend.
- Los filtros y la búsqueda del catálogo viven en la URL (query string) para poder compartirla.
- Valores en COP con `Intl.NumberFormat` desde `lib/format.ts`, sin decimales.
- Componentes funcionales con hooks; una responsabilidad por componente. Componentes de UI reutilizables en `components/ui/` (átomos, moléculas, organismos). Antes de crear un componente nuevo en una pantalla, revisa si ya existe en el design system; colores, espaciados y tipografía salen de los tokens, no de valores sueltos.
- Textos de interfaz en español.

## Diseño y accesibilidad

- Responsive desde 360 px de ancho, sin desplazamiento horizontal. Diseña primero para celular.
- En celular, los filtros se abren en un panel desplegable.
- Contraste suficiente, navegación con teclado, foco visible y texto alternativo en las portadas.
- Estados vacíos, de carga y de error en cada pantalla que consulte datos.
- Modo oscuro (MVP 4): clase `dark` en `<html>`, variante `@custom-variant dark (&:where(.dark, .dark *))`, preferencia guardada en `localStorage` y respeto de la preferencia del sistema. El lector EPUB también cambia de tema.
- El diseño aprobado está en `docs/design/` (exportado de Claude Design, una carpeta por MVP: `MVP1`, `MVP2`...). Es la fuente de verdad visual: antes de implementar una pantalla o componente, abre su archivo allí y respeta colores, tipografía, espaciado y estructura. Si el diseño contradice un requerimiento o no cubre un estado (vacío, error, carga), avisa a la persona usuaria en vez de inventar.
- El skill `frontend-design` solo se usa para pantallas que no tienen diseño en `docs/design/`.

## Lector EPUB (MVP 2)

- Se abre solo después de pedir `GET /books/:id/read-url`; el enlace firmado dura 5 minutos y no se guarda.
- Guarda la posición (CFI) en cada cambio de página con debounce, con `PUT /me/reading-progress/:bookId`, y la restaura al abrir.
- Si el API responde 403, muestra la opción de alquilar o comprar.

## Pago simulado (MVP 3)

- La pantalla de pago muestra un aviso visible de que es un entorno de pruebas.
- Valida en el cliente la fecha de vencimiento (no pasada) y el CVV (3 dígitos). El número completo de la tarjeta solo viaja en esa petición; nunca lo guardes ni lo registres en logs o en Sentry.
- Para el estado pendiente, consulta `GET /payments/:id` periódicamente hasta que cambie.

## Variables de entorno

Solo `VITE_SENTRY_DSN`. Todo lo que empieza con `VITE_` es público: nunca pongas claves secretas.
