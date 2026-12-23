---
name: frontend-unit-tests
description: Cómo escribir pruebas unitarias del frontend de ebooks-app (React 19, Vite, TanStack Query 5, React Hook Form + Zod) con Vitest y React Testing Library: componentes de UI, hooks de datos, formularios, esquemas Zod, utilidades de `lib/format.ts` y `ProtectedRoute`. Úsalo siempre que haya que agregar, completar o corregir pruebas en `frontend/`, o al terminar un componente, hook o formulario que deba quedar probado. Aplícalo ante frases como "agrega tests al front", "prueba este componente", "test del formulario", "prueba el hook", aunque el usuario no mencione el skill.
---

# Frontend: pruebas unitarias (Vitest + Testing Library)

Complementa `frontend/CLAUDE.md` y `frontend-best-practices`. Se prueba **lo que el usuario ve y hace**, no la implementación: texto en pantalla, errores junto a campos, botones deshabilitados, redirecciones, formatos de COP. Si un refactor interno no cambia el comportamiento, los tests no deben romperse.

## Requisito previo: herramientas de prueba

La guía del proyecto **no incluye** un runner de pruebas en el front (solo `lint` y `build`). Antes de escribir el primer test:

1. Comprueba si ya están en `frontend/package.json`: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`.
2. Si faltan, **justifica la instalación al usuario y espera su aprobación** (regla de dependencias del `CLAUDE.md` raíz; son devDependencies gratuitas, coherentes con el Vitest del backend). Después agrega:
   - script `"test": "vitest run"` y `"test:watch": "vitest"`,
   - bloque `test` en `vite.config.ts`: `environment: "jsdom"`, `setupFiles: ["./src/test/setup.ts"]`, `globals: false`,
   - `src/test/setup.ts` con `import "@testing-library/jest-dom/vitest"` y `afterEach(cleanup)`,
   - tipos `vitest/globals` no necesarios si importas `describe/it/expect` explícitamente (preferido).
3. Cuando existan, `npm test` pasa a ser parte del cierre de HU junto a `lint` y `build`.

## Qué probar y qué no

Prueba:
- **Formularios** (login, registro, checkout, admin): validación Zod visible junto al campo, envío con datos válidos, botón deshabilitado en `isPending`, error del servidor mostrado.
- **Hooks de TanStack Query** con lógica propia (sondeo de pago, invalidaciones, `enabled`).
- **Componentes de UI** con comportamiento (Modal: Esc y foco; Pagination; Button en carga).
- **Estados**: cargando, vacío, error y con datos en pantallas que consultan.
- **`ProtectedRoute`**: sin sesión → login; rol incorrecto → bloqueo; rol correcto → contenido.
- **Utilidades**: `formatCop` (sin decimales, separadores es-CO), fechas, esquemas Zod de formularios.

No pruebes: estilos Tailwind, librerías (react-reader, Recharts internamente), ni el backend. El lector EPUB se prueba solo en su lógica propia (guardar CFI con debounce, mostrar opción de comprar ante 403), mockeando `react-reader`.

## Ubicación y nombres

- Junto al archivo: `Componente.test.tsx`, `useAlgo.test.ts`, `format.test.ts`.
- `describe` por componente/hook; `it` en español describiendo el comportamiento visible: `it("muestra el error junto al correo si el formato es inválido")`.

## Flujo

1. Toma los escenarios Gherkin de la HU que sean de UI.
2. Define casos: feliz, validación, error del API, estados vacío/carga, accesibilidad básica (rol/label).
3. Escribe con consultas por rol y texto accesible. Corre `npx vitest run <archivo>`.
4. Al cierre: `npm run lint && npm run build && npm test`.

## Utilidad de render

Crea una sola vez `src/test/render.tsx` que envuelva con providers de prueba. Cada test usa **su propio** `QueryClient` (sin caché compartida entre tests y sin reintentos, que ralentizan los fallos):

```tsx
export function renderWithProviders(ui: ReactElement, { route = "/", ...opts } = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    user: userEvent.setup(),
    ...render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </QueryClientProvider>,
      opts,
    ),
  };
}
```

Si el componente usa `AuthProvider`, agrega una versión de prueba con el usuario/rol inyectable en lugar de la real.

## Consultas y acciones

- Orden de preferencia: `getByRole` (con `name`) → `getByLabelText` → `getByText`. `data-testid` solo como último recurso.
- `userEvent` (no `fireEvent`): `await user.type(...)`, `await user.click(...)`.
- Asíncrono: `await screen.findBy...` o `waitFor`; para ausencia, `queryBy...` y `not.toBeInTheDocument()`.
- Accesibilidad como prueba: si no puedes encontrar el campo por su label o el botón por su rol, es un bug de accesibilidad del componente, no del test.

## Mockear el API

El front llama siempre vía `lib/api.ts`. Mockea ese módulo en el borde; nunca `fetch` global ni URLs:

```tsx
vi.mock("../../lib/api", () => ({ api: { get: vi.fn(), post: vi.fn() } }));
const mockedApi = vi.mocked(api, true);

mockedApi.get.mockResolvedValue({ data: [], total: 0 });          // vacío
mockedApi.post.mockRejectedValue(new ApiError(409, "Ya tienes…")); // error de negocio
```

- Usa el `ApiError` real para errores, para que el componente reciba lo mismo que en producción.
- No mockees TanStack Query: se prueba con el `QueryClient` real de prueba.
- Para sondeo (`refetchInterval`) usa `vi.useFakeTimers()` y avanza con `vi.advanceTimersByTimeAsync`.
- Resetea mocks en `beforeEach` (`vi.resetAllMocks()`).

## Ejemplo: formulario

```tsx
it("muestra el error junto al correo si el formato es inválido", async () => {
  const { user } = renderWithProviders(<LoginForm />);

  await user.type(screen.getByLabelText(/correo/i), "no-es-correo");
  await user.click(screen.getByRole("button", { name: /iniciar sesión/i }));

  expect(await screen.findByText(/correo válido/i)).toBeInTheDocument();
  expect(mockedApi.post).not.toHaveBeenCalled();
});
```

## Reglas del dominio que deben quedar cubiertas

- **COP:** `formatCop(19900)` → texto con símbolo y sin decimales; nunca `.00`.
- **Auth:** mensajes genéricos; el token no se guarda en `localStorage` (aseva `localStorage` vacío tras el login).
- **Pago simulado:** aviso de entorno de pruebas visible; vencimiento pasado y CVV ≠ 3 dígitos rechazados; el número de tarjeta no se escribe en consola ni en storage.
- **Roles en UI:** el admin/soporte ve opciones según rol, pero recuerda que es solo UX; la seguridad la prueba el backend.
- **Lector:** 403 al pedir `read-url` → ofrece alquilar o comprar; la URL firmada no se persiste.
- **Catálogo:** filtros y búsqueda se reflejan en la URL (query string).

## Evita

- Probar detalles internos (estado, nombres de funciones, número de renders).
- Snapshots de DOM completos.
- `act` manual y `waitFor` con `setTimeout`/sleeps reales.
- Compartir `QueryClient` o estado entre tests.
- Tests que pasan aunque se rompa la funcionalidad: si quitas la validación y el test sigue verde, sobra.
- `any` sin comentario; `as` para callar tipos.

## Cierre

- [ ] Cada escenario de UI de la HU tiene su `it`, con estados vacío, carga y error si hay consulta.
- [ ] Consultas por rol/label; sin `data-testid` innecesarios.
- [ ] Cada test con su propio `QueryClient`, sin red real ni timers reales.
- [ ] `npm run lint`, `npm run build` y `npm test` en verde.
