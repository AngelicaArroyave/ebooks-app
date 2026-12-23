# MVP 1: Catálogo

Dec 17, 2026 · @Angelica

Parte de *Requerimientos v2: Plataforma de alquiler y venta de ebooks*. Duración estimada: 3 a 4 semanas a medio tiempo.

## Objetivo

Tener el proyecto montado y desplegado, con un panel donde el administrador carga libros y una web pública responsive donde cualquier visitante los explora.

**Demo al cerrar:** el administrador crea un libro con portada y EPUB desde el panel, lo publica, y un visitante lo encuentra desde el celular buscando por título.

## Alcance

- Requerimientos: RF-CAT-01 a RF-CAT-05, RF-AUT-04 (solo administrador), RF-ADM-01, RF-ADM-02, RF-UX-01.
- Fuera de este MVP: registro de clientes, compra, alquiler, lector, pagos.

## Historias de usuario

### HU-1.0 Design system base

Como equipo de desarrollo, quiero un sistema de diseño implementado como componentes reutilizables para que todas las pantallas sean consistentes y no se repitan estilos.

Es una historia técnica del frontend (sin backend ni tablas). Parte del diseño de la etapa 0 de `docs/Pantallas a disenar.md`, exportado en `docs/design/MVP1/`; los tokens y componentes deben coincidir con ese diseño. Va primero porque las pantallas de HU-1.1 en adelante lo consumen.

```gherkin
Escenario: Tokens de diseño
  Dado el archivo styles/theme.css con @theme de Tailwind 4
  Entonces define colores (claro y oscuro), tipografía, espaciado, radios y sombras
  Y los componentes usan solo esos tokens, sin valores sueltos
  Y el modo oscuro solo se define aquí; su activación queda para HU-4.8

Escenario: Estructura atómica
  Entonces components/ui/ se organiza en atoms, molecules y organisms
  Y un átomo no importa de moléculas ni organismos, y una molécula solo de átomos
  Y los componentes de ui/ solo reciben props, sin llamadas al API

Escenario: Componentes base
  Entonces existen los átomos Button, Input, Badge, Spinner, Label e Icon
  Y las moléculas FormField, BookCard, Pagination, Alert y StatusTag
  Y los organismos DataTable, Modal, ConfirmDialog, BookGrid y Toast
  Y cada uno se importa desde "@/components/ui"

Escenario: Accesibilidad y celular
  Cuando se usa cualquier componente en un ancho de 360 px
  Entonces no hay desplazamiento horizontal
  Y tiene foco visible, contraste suficiente y navegación con teclado

Escenario: Estados
  Entonces los componentes con datos o acciones cubren sus estados: normal, foco, deshabilitado, cargando y error
```

Notas:

- Solo se construye lo que usa el MVP 1. Los componentes que solo necesiten MVP posteriores (por ejemplo, el formulario de pago) se agregan en su HU.
- Cada componente lleva su prueba con Vitest y Testing Library (cobertura mínima 80%).
- Opcional: una página `/design-system` solo en desarrollo que muestre todos los componentes.

### HU-1.1 Iniciar sesión como administrador

Como administrador, quiero iniciar sesión en el panel para gestionar el catálogo.

```gherkin
Escenario: Login correcto
  Dado un usuario con rol admin y estado active
  Cuando ingresa su correo y contraseña correctos
  Entonces accede al panel y recibe un token de acceso

Escenario: Credenciales incorrectas
  Cuando ingresa una contraseña incorrecta
  Entonces ve el mensaje "Correo o contraseña incorrectos" sin indicar cuál falló

Escenario: Demasiados intentos
  Dado que falló 5 veces en 15 minutos
  Entonces el sistema bloquea nuevos intentos temporalmente

Escenario: Ruta protegida
  Dado un usuario sin sesión o con rol client
  Cuando intenta abrir una ruta del panel
  Entonces es redirigido y el API responde 401 o 403
```

Nota: el primer administrador se crea con un script de semilla (`seed`).

### HU-1.2 Gestionar autores, géneros y editoriales

Como administrador, quiero crear, editar y eliminar autores, géneros y editoriales para clasificar los libros.

```gherkin
Escenario: Crear género
  Cuando crea el género "Novela"
  Entonces aparece en el listado y se genera el slug "novela"

Escenario: Nombre duplicado
  Cuando intenta crear un género con un nombre que ya existe
  Entonces ve un error de validación

Escenario: Eliminar autor en uso
  Dado un autor asociado a libros
  Cuando intenta eliminarlo
  Entonces el sistema lo impide e indica cuántos libros lo usan
```

### HU-1.3 Crear y editar libros

Como administrador, quiero registrar un libro con sus datos, portada, archivo EPUB y precios para ofrecerlo en el catálogo.

```gherkin
Escenario: Crear libro completo
  Cuando completa título, autores, géneros, idioma, sinopsis, precio de compra, precio de alquiler y días de alquiler
  Y sube una portada JPG/PNG/WebP de hasta 2 MB
  Y sube un archivo EPUB de hasta 50 MB
  Entonces el libro se guarda en estado draft
  Y la portada queda en un bucket público y el EPUB en un bucket privado de Supabase Storage

Escenario: Archivo inválido
  Cuando sube un archivo que no es EPUB
  Entonces ve un error y el libro no se guarda

Escenario: Validaciones
  Cuando deja vacío el título o ingresa un precio negativo o ISBN inválido
  Entonces ve el error junto al campo
```

### HU-1.4 Publicar y archivar libros

Como administrador, quiero cambiar el estado de un libro para controlar qué se ve en el catálogo.

```gherkin
Escenario: Publicar
  Dado un libro en draft con portada y EPUB
  Cuando lo publica
  Entonces aparece en el catálogo público

Escenario: Publicar sin EPUB
  Dado un libro sin archivo EPUB
  Cuando intenta publicarlo
  Entonces el sistema lo impide

Escenario: Archivar
  Cuando archiva un libro publicado
  Entonces deja de verse en el catálogo pero no se borra
```

### HU-1.5 Explorar el catálogo

Como visitante, quiero ver los libros disponibles sin registrarme.

```gherkin
Escenario: Listado
  Cuando entra a la página principal
  Entonces ve solo los libros publicados, con portada, título, autor y precios
  Y el listado se pagina de 12 en 12

Escenario: Filtros
  Cuando filtra por género "Novela" e idioma "Español"
  Entonces solo ve libros que cumplen ambos filtros
  Y los filtros quedan en la URL para poder compartirla
```

### HU-1.6 Buscar libros

Como visitante, quiero buscar por título, autor o ISBN.

```gherkin
Escenario: Búsqueda parcial
  Cuando escribe "quijo"
  Entonces ve "Don Quijote de la Mancha"

Escenario: Sin resultados
  Cuando busca un texto que no existe
  Entonces ve un mensaje de "No encontramos libros" y un enlace para limpiar la búsqueda
```

### HU-1.7 Ver detalle del libro

Como visitante, quiero ver toda la información de un libro antes de decidir.

```gherkin
Escenario: Detalle
  Cuando abre un libro
  Entonces ve portada, sinopsis, autores, géneros, editorial, año, idioma, páginas, ISBN
  Y ve el precio de compra y el precio de alquiler con sus días
  Y ve botones de Comprar y Alquilar que lo invitan a iniciar sesión (sin funcionalidad aún)
```

### HU-1.8 Usar la web desde el celular

Como visitante, quiero que la web se vea bien en cualquier dispositivo.

```gherkin
Escenario: Celular
  Dado una pantalla de 360 px de ancho
  Entonces el catálogo se muestra en una o dos columnas sin desplazamiento horizontal
  Y los filtros se abren en un panel desplegable
```

## Tareas técnicas

- Crear repositorio con `frontend/` (React + Vite + TypeScript + Tailwind) y `backend/` (Express + TypeScript).
- Configurar ESLint, Prettier y TypeScript estricto.
- Backend por capas: rutas, controladores, servicios, repositorios; manejo central de errores; validación con Zod.
- Prisma con PostgreSQL en Neon; migraciones de `users`, `authors`, `genres`, `publishers`, `books`, `book_authors`, `book_genres`.
- Script `seed` con un administrador y 10 a 20 libros de dominio público (Proyecto Gutenberg).
- Autenticación JWT (acceso + refresh en cookie httpOnly) y middleware de roles.
- Subida de archivos a Supabase Storage (bucket público `covers`, bucket privado `ebooks`).
- Búsqueda con `pg_trgm` o tsvector.
- Swagger en `/docs`.
- GitHub Actions (configurar después del scaffold de `backend/` y `frontend/`, cuando existan los scripts de `package.json`; detalle en la sección 7.3 de la guía):
  - `.github/workflows/ci.yml`: en cada push y pull request, jobs separados para `backend` y `frontend` con `npm ci`, lint, typecheck, pruebas con cobertura (umbral 80%) y build.
  - `npm audit --audit-level=high` como paso del CI.
  - `.github/workflows/codeql.yml`: escaneo de seguridad de JavaScript/TypeScript en push a `main`, pull requests y una vez por semana.
  - `.github/dependabot.yml`: actualizaciones semanales de npm en `backend/` y `frontend/`, y de GitHub Actions.
- Despliegue: frontend en Vercel, backend en Render, variables de entorno en cada plataforma.
- Mensaje de “cargando, el servidor está despertando” en el front cuando el API tarda.

## Definición de terminado

- Todas las historias (HU-1.0 a HU-1.8) cumplen sus criterios en el entorno desplegado.
- Pruebas unitarias de los servicios de libros y autenticación.
- README con instrucciones para correr el proyecto localmente.
- Sin secretos en el repositorio.
