---
name: frontend-best-practices
description: Buenas prácticas y patrones de código para el frontend de ebooks-app (React 19, Vite, TypeScript estricto, Tailwind CSS 4, React Router 7, TanStack Query 5, React Hook Form + Zod, react-reader). Úsalo siempre que vayas a crear o modificar algo dentro de `frontend/`: páginas, componentes, hooks de datos, formularios, rutas, lector EPUB, checkout, panel de administración, estilos o accesibilidad. Aplícalo también ante frases como "crea la pantalla", "agrega el formulario", "implementa la HU en el front", "haz el componente", aunque el usuario no mencione el skill.
---

# Frontend: buenas prácticas

Complementa `frontend/CLAUDE.md` (stack, estructura, API, diseño, lector, pago). Aquí van los patrones concretos para escribir código consistente. Si algo contradice `CLAUDE.md` o `docs/`, mandan ellos.

## Flujo para una pantalla nueva

1. Revisa la HU, sus escenarios Gherkin y la ruta (sección 5.6 de la guía).
2. Define los tipos de respuesta del API en `features/<x>/types.ts` (no importes código del backend).
3. Hook de TanStack Query en `features/<x>/hooks/` (`useBooks`, `useCreateBook`).
4. Esquema Zod del formulario, si hay.
5. Componentes y página. Para pantallas nuevas, usa antes el skill `frontend-design` para evitar el aspecto genérico.
6. Registra la ruta en `app/router.tsx` (con `ProtectedRoute` y rol si aplica).
7. Revisa a 360 px, con teclado, y los tres estados (carga, vacío, error).
8. `npm run lint && npm run build`.

## Datos del servidor (TanStack Query)

- Todo dato del servidor vive en la caché de Query. No lo copies a `useState` ni a un contexto global.
- Claves de consulta jerárquicas y centralizadas por feature:

```ts
export const bookKeys = {
  all: ["books"] as const,
  list: (filters: BookFilters) => [...bookKeys.all, "list", filters] as const,
  detail: (id: string) => [...bookKeys.all, "detail", id] as const,
};
```

- Un hook por operación; la página no llama a `api` directamente.

```ts
export function useCreateBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBookInput) => api.post<Book>("/books", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookKeys.all }),
  });
}
```

- Tras cada mutación, invalida las consultas afectadas.
- `enabled` para consultas que dependen de un valor aún no disponible.
- Sondeo (estado de pago pendiente): `refetchInterval` que devuelve `false` cuando el estado ya es final.
- No reintentes errores 4xx: configura `retry` para que solo repita fallos de red o 5xx.
- Los datos que dependen del usuario (biblioteca, pagos) deben limpiarse (`qc.clear()`) al cerrar sesión.

## Llamadas al API

- Siempre por `lib/api.ts` y rutas `/api/...`. Nunca `fetch` suelto, ni URLs absolutas al backend.
- El access token vive en memoria. Nada de `localStorage`/`sessionStorage` para tokens.
- Errores tipados (`ApiError` con `status` y `message`): muestra `message` al usuario; nunca el stack ni texto crudo del servidor.
- Petición lenta (Render dormido): tras unos segundos, "Cargando, el servidor está despertando".

## Formularios (React Hook Form + Zod)

```tsx
const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });
```

- El esquema Zod vive en la feature y es la fuente del tipo (`z.infer`).
- Error junto al campo, enlazado con `aria-describedby`/`aria-invalid`; `label` asociado a cada input.
- Deshabilita el botón de envío mientras `isPending` para evitar dobles envíos.
- Errores del servidor (409, 400) se muestran en el formulario con `setError` o un aviso arriba, no con `alert()`.
- Mensajes de auth genéricos: no digas "este correo no existe" ni "contraseña incorrecta" por separado.
- Tarjeta (MVP 3): valida vencimiento no pasado y CVV de 3 dígitos; el número solo va en esa petición, sin guardarlo ni loguearlo (tampoco en Sentry ni en el estado persistente). Usa `autoComplete` correcto.

## Componentes

- Funcionales, con hooks. Una responsabilidad por componente; si una página pasa de ~150 líneas, divídela.
- Reutilizables en `components/ui/` (sin conocer el dominio). Específicos del dominio en `features/<x>/components/`.
- Props tipadas con `interface`; sin `any`. Valores opcionales con valor por defecto explícito.
- Listas con `key` estable (id), nunca el índice.
- No derives estado con `useEffect` si se puede calcular durante el render. `useMemo`/`useCallback` solo con una razón medida.
- Efectos con limpieza (temporizadores, listeners). Debounce para guardar progreso de lectura.
- Nunca `dangerouslySetInnerHTML` con contenido del usuario o del API.

## Rutas y URL

- `ProtectedRoute` valida sesión y rol, solo como experiencia de usuario; la seguridad real es del backend. Un 401/403 del API debe manejarse igual (redirigir a login o mostrar el aviso).
- Filtros, búsqueda y página del catálogo viven en `useSearchParams`, no en estado local, para que el enlace se pueda compartir.
- Rutas en español según la guía (`/libros/:id`, `/mi-biblioteca`).
- Carga perezosa (`lazy`) del lector y del panel admin para no inflar el bundle público.

## Estilos (Tailwind 4) y diseño

- Clases de utilidad en el JSX; para condicionales usa `clsx`. Sin CSS aparte salvo `index.css`.
- Diseña primero para 360 px; añade `sm:`/`md:`/`lg:` al crecer. Sin scroll horizontal. Prueba imágenes y tablas largas.
- Dark mode (MVP 4): variantes `dark:` desde el inicio en componentes nuevos para no rehacerlos. Evita colores fijos sin su par oscuro.
- Reutiliza tokens/espaciados existentes; no inventes tamaños arbitrarios (`w-[437px]`).
- Tablas del panel en celular: cámbialas a tarjetas o permite scroll interno del contenedor, nunca de la página.

## Accesibilidad

- Elementos semánticos (`button`, `a`, `nav`, `main`, `h1`…), no `div` con `onClick`.
- Foco visible; orden de tabulación lógico; los modales atrapan el foco, cierran con Esc y devuelven el foco.
- Contraste suficiente; no uses solo el color para comunicar estado.
- `alt` descriptivo en portadas (título del libro); decorativas con `alt=""`.
- Anuncia carga y errores con `role="status"`/`role="alert"`.

## Estados obligatorios

Toda pantalla que consulte datos resuelve los cuatro: cargando (`Spinner` o esqueleto), vacío (mensaje + acción), error (mensaje + "Reintentar") y con datos. Mutaciones: feedback de éxito y de error.

## Formato y textos

- COP: `formatCop()` de `lib/format.ts` (`Intl.NumberFormat`, sin decimales). Fechas: `lib/format.ts`, zona del usuario.
- Textos de interfaz en español; código, nombres y commits en inglés.
- Lector EPUB: abre solo tras `GET /books/:id/read-url`; no guardes la URL; 403 → ofrecer alquilar o comprar; CFI guardado con debounce y restaurado al abrir.

## Seguridad

- `VITE_*` es público: jamás claves secretas.
- No registres tokens, tarjetas ni datos personales en consola ni en Sentry.
- No confíes en el rol del cliente para decisiones: solo oculta UI.
- Dependencia nueva: solo si está en la guía; si no, justifícala antes de instalarla.

## TypeScript

- `strict`, sin `any` salvo comentario con el porqué. `unknown` en bordes y estrecha con Zod.
- Tipos de respuestas del API definidos en el front; cámbialos junto con el contrato.
- Evita `as` para silenciar errores; corrige el tipo.

## Antes de dar la HU por terminada

- [ ] `npm run lint` y `npm run build` en verde.
- [ ] Probado a 360 px, sin scroll horizontal.
- [ ] Carga, vacío y error resueltos; teclado y foco revisados.
- [ ] Cada escenario Gherkin de la HU verificado.
- [ ] Sin tokens en `localStorage`, sin secretos, sin datos sensibles en logs.
