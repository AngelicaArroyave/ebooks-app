# Requerimientos v2: Plataforma de alquiler y venta de ebooks

Dec 17, 2026 · @Angelica

Versión 2 del documento de requerimientos. Reemplaza a *Requerimientos para Alquiler.md* (que se conserva sin cambios como referencia) e incorpora las decisiones tomadas en la revisión.

## 1. Introducción

### 1.1 Descripción

Plataforma web responsive para **comprar y alquilar libros digitales (EPUB)** y leerlos directamente en el navegador. Tiene dos partes: una **web para clientes** y un **panel de administración**.

Es un **proyecto ficticio** con fines de aprendizaje y portafolio, pero se desarrolla con buenas prácticas, como si fuera a producción.

### 1.2 Objetivos

- Permitir a cualquier visitante explorar el catálogo sin registrarse.
- Permitir a clientes registrados comprar o alquilar ebooks y leerlos en el navegador desde cualquier dispositivo.
- Simular de punta a punta el proceso de pago y la emisión de comprobantes.
- Facilitar a administradores la gestión del catálogo, usuarios y ventas.

### 1.3 Decisiones de alcance

| Tema | Decisión |
| --- | --- |
| Tipo de libro | Solo digital, formato **EPUB**. Libros físicos quedan para el futuro. |
| Modelo comercial | **Compra** (acceso permanente) y **alquiler** (acceso por días). Pago único por libro. Sin suscripciones en esta etapa. |
| Plataforma | Web **responsive** (escritorio, tablet, celular) en el navegador. Sin apps nativas ni de escritorio. |
| Pagos | **Proceso de pago simulado** dentro de la plataforma. Sin pasarela real. |
| Comprobantes | Comprobante de pago en PDF. **No** es factura electrónica (no aplica DIAN por ser ficticio). |
| Sucursales | No aplica en esta etapa. |
| Costo de herramientas | Todo con planes gratuitos. |
| Contenido | Libros de **dominio público** (por ejemplo, Proyecto Gutenberg) para la demo. |

### 1.4 Fuera de alcance (por ahora)

Libros físicos (sucursales, ejemplares, mora, devoluciones, envíos), suscripciones, pasarela de pago real, facturación electrónica, apps nativas, 2FA al iniciar sesión, recomendaciones con ML, chat, notificaciones push, DRM profesional, formato PDF.

## 2. Actores y roles

| Rol | Descripción |
| --- | --- |
| **Visitante** | Sin cuenta. Navega y busca en el catálogo. |
| **Cliente** | Con cuenta verificada. Compra, alquila, lee, ve su biblioteca y sus pagos. |
| **Soporte** | Personal del panel. Consulta usuarios, órdenes y pagos; bloquea o desbloquea cuentas. No gestiona catálogo ni configuración. |
| **Administrador** | Acceso total al panel: catálogo, usuarios, roles, reportes, auditoría y configuración. |
| **Sistema** | Procesos automáticos: tarea diaria de vencimientos, envío de correos, procesador de pagos simulado. |

## 3. Requerimientos funcionales

Cada requerimiento indica el MVP en el que se entrega.

### 3.1 Catálogo (web de clientes)

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-CAT-01 | Listado de libros publicados con portada, título, autor y precios, paginado. | 1 |
| RF-CAT-02 | Filtros por género, autor, idioma y rango de precio. | 1 |
| RF-CAT-03 | Búsqueda por título, autor o ISBN. | 1 |
| RF-CAT-04 | Detalle del libro: portada, sinopsis, autores, géneros, editorial, año, idioma, páginas, ISBN, precio de compra, precio y duración del alquiler. | 1 |
| RF-CAT-05 | El catálogo se puede ver sin iniciar sesión. | 1 |

### 3.2 Cuenta y autenticación

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-AUT-01 | Registro con nombre, correo y contraseña, aceptando términos y política de privacidad. | 2 |
| RF-AUT-02 | **Verificación por código:** al registrarse, el usuario recibe por correo un código de 6 dígitos y debe ingresarlo en la plataforma para activar la cuenta. | 2 |
| RF-AUT-03 | Reenviar el código de verificación. | 2 |
| RF-AUT-04 | Inicio y cierre de sesión. | 1 (admin) / 2 (clientes) |
| RF-AUT-05 | Recuperar contraseña mediante enlace enviado al correo. | 2 |
| RF-AUT-06 | Ver y editar perfil (nombre) y cambiar contraseña. | 2 |
| RF-AUT-07 | Eliminar la cuenta (borrado lógico y anonimización de datos personales). | 2 |

### 3.3 Compra, alquiler y biblioteca

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-BIB-01 | Comprar un libro: otorga acceso permanente. | 2 (sin pago) / 3 (con pago) |
| RF-BIB-02 | Alquilar un libro: otorga acceso por los días definidos para ese libro. | 2 / 3 |
| RF-BIB-03 | Extender un alquiler vigente: suma un nuevo periodo a la fecha de vencimiento actual. | 2 / 3 |
| RF-BIB-04 | “Mi biblioteca”: libros comprados y alquilados, con días restantes en los alquileres y sección de vencidos. | 2 |
| RF-BIB-05 | El detalle del libro muestra el estado del usuario frente a ese libro (no lo tiene, alquilado hasta X, comprado). | 2 |

### 3.4 Lectura

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-LEC-01 | Lector EPUB en el navegador, usable en celular, con navegación por capítulos y tamaño de letra ajustable. | 2 |
| RF-LEC-02 | Solo puede abrir el libro quien tenga una licencia vigente. | 2 |
| RF-LEC-03 | El archivo no se puede descargar directamente: se sirve con enlaces firmados que caducan en pocos minutos. | 2 |
| RF-LEC-04 | Guardar la última posición de lectura y retomarla. | 2 |

### 3.5 Pagos simulados y comprobantes

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-PAG-01 | Checkout: resumen de la orden (libro, tipo, duración, valor) antes de pagar. | 3 |
| RF-PAG-02 | Pantalla de **pago simulado** con datos de tarjeta de prueba. El resultado depende del número de tarjeta (ver regla RN-PAG-02). | 3 |
| RF-PAG-03 | El acceso al libro solo se otorga cuando el pago queda **aprobado**. | 3 |
| RF-PAG-04 | Pantalla de resultado: aprobado, rechazado o pendiente, con opción de reintentar. | 3 |
| RF-PAG-05 | “Mis pagos”: historial con fecha, libro, tipo, valor y estado. | 3 |
| RF-PAG-06 | Descargar el **comprobante de pago en PDF** de cada pago aprobado. | 3 |
| RF-PAG-07 | Enviar el comprobante por correo al aprobarse el pago. | 3 |

### 3.6 Notificaciones por correo

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-NOT-01 | Código de verificación de cuenta y enlace de recuperación de contraseña. | 2 |
| RF-NOT-02 | Confirmación de pago con comprobante adjunto. | 3 |
| RF-NOT-03 | Aviso de alquiler por vencer (1 día antes). | 3 |
| RF-NOT-04 | Aviso de alquiler vencido. | 3 |

### 3.7 Panel de administración

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-ADM-01 | CRUD de libros: metadatos, portada, archivo EPUB, precio de compra, precio y días de alquiler, estado (borrador, publicado, archivado). | 1 |
| RF-ADM-02 | CRUD de autores, géneros y editoriales. | 1 |
| RF-ADM-03 | Listado de órdenes y pagos con filtros por fecha, estado y tipo. | 3 |
| RF-ADM-04 | Ver el detalle de un pago y su comprobante. | 3 |
| RF-ADM-05 | Dashboard: ventas y alquileres del periodo, ingresos, libros más vendidos y alquilados, alquileres por vencer, usuarios nuevos. | 4 |
| RF-ADM-06 | Gestión de usuarios: listar, buscar, ver detalle (biblioteca y pagos), bloquear y desbloquear. | 4 |
| RF-ADM-07 | Gestión de roles: asignar Administrador, Soporte o Cliente. | 4 |
| RF-ADM-08 | Revocar una licencia manualmente (por ejemplo, para simular un reembolso). | 4 |
| RF-ADM-09 | Auditoría: registro de quién hizo qué y cuándo en el panel. | 4 |
| RF-ADM-10 | Exportar reportes de ventas y alquileres a CSV. | 4 |
| RF-ADM-11 | Configuración general: moneda, días de alquiler por defecto, datos que aparecen en el comprobante. | 4 |

### 3.8 Procesos automáticos

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-SIS-01 | Tarea diaria (8:00 a.m. hora Colombia) que marca alquileres vencidos y envía los avisos de vencimiento. | 2 (vencer) / 3 (correos) |
| RF-SIS-02 | Limpieza de órdenes pendientes con más de 24 horas (pasan a canceladas). | 3 |

### 3.9 Experiencia de usuario

| Código | Requerimiento | MVP |
| --- | --- | --- |
| RF-UX-01 | Interfaz responsive en celular, tablet y escritorio. | 1 |
| RF-UX-02 | Modo oscuro con selección manual y por preferencia del sistema. | 4 |

## 4. Reglas de negocio

**Licencias de acceso**

- RN-LIC-01: Comprar o alquilar crea una **licencia** (`license`) que vincula al usuario con el libro.
- RN-LIC-02: Licencia de compra: `expires_at` vacío (permanente). Licencia de alquiler: `expires_at = inicio + días de alquiler del libro`.
- RN-LIC-03: Un usuario no puede alquilar un libro que ya compró.
- RN-LIC-04: Si el usuario tiene un alquiler vigente y vuelve a alquilar, el nuevo periodo se suma a la fecha de vencimiento actual (extensión).
- RN-LIC-05: Si el usuario tiene un alquiler vigente y compra el libro, el alquiler se cierra y queda la licencia permanente.
- RN-LIC-06: El acceso se valida **en cada solicitud** comparando `expires_at` con la hora actual. La tarea diaria solo actualiza el estado y envía correos.

**Precios**

- RN-PRE-01: Moneda COP, valores enteros sin decimales.
- RN-PRE-02: Cada libro define su precio de compra, su precio de alquiler y sus días de alquiler (por defecto 14).
- RN-PRE-03: La orden guarda una **copia del precio** al momento de crearla; cambios posteriores de precio no la afectan.

**Verificación de cuenta**

- RN-VER-01: El código tiene 6 dígitos y vence a los 15 minutos.
- RN-VER-02: Máximo 5 intentos por código; al superarlos hay que pedir uno nuevo.
- RN-VER-03: Se puede reenviar un código cada 60 segundos; el nuevo invalida al anterior.
- RN-VER-04: Mientras la cuenta no esté verificada, el usuario no puede comprar ni alquilar.
- RN-VER-05: El código se guarda cifrado (hash), nunca en texto plano.

**Pagos simulados**

- RN-PAG-01: Estados del pago: `pending`, `approved`, `rejected`.
- RN-PAG-02: Tarjetas de prueba: terminada en **4242** se aprueba; terminada en **0002** se rechaza (fondos insuficientes); terminada en **0005** queda pendiente unos segundos y luego se aprueba (para probar el estado intermedio). Cualquier otra tarjeta se rechaza.
- RN-PAG-03: Nunca se guarda el número completo de la tarjeta; solo los últimos 4 dígitos.
- RN-PAG-04: El procesador simulado se implementa detrás de una interfaz `PaymentProvider`, para poder reemplazarlo por una pasarela real (por ejemplo, sandbox de Mercado Pago) sin cambiar el resto del sistema.
- RN-PAG-05: La confirmación del pago llega por un **webhook interno** firmado, igual que con una pasarela real. Procesar el mismo evento dos veces no debe duplicar licencias (idempotencia).

**Comprobantes**

- RN-COM-01: Se emite un comprobante por cada pago aprobado, con número consecutivo único (por ejemplo, `CP-000123`).
- RN-COM-02: Contenido: número, fecha, datos del cliente, libro, tipo (compra o alquiler y días), valor, método (tarjeta terminada en XXXX), referencia del pago y la leyenda “Comprobante de pago. No es una factura electrónica”.
- RN-COM-03: El PDF se genera bajo demanda a partir de los datos guardados; no se almacena el archivo.

**Cuentas**

- RN-CTA-01: Un usuario bloqueado no puede iniciar sesión, pero conserva sus datos.
- RN-CTA-02: Eliminar la cuenta anonimiza nombre y correo; los pagos y comprobantes se conservan para los reportes.

## 5. Requerimientos no funcionales

| Código | Requerimiento |
| --- | --- |
| RNF-01 | **Responsive** y usable desde 360 px de ancho. |
| RNF-02 | **Accesibilidad** básica: contraste suficiente, navegación con teclado, textos alternativos en portadas. |
| RNF-03 | Catálogo con respuesta del API menor a 1 s con el servidor despierto. Se acepta una espera de hasta \~1 minuto en la primera petición cuando el backend está dormido (limitación del plan gratuito); el front muestra un mensaje de “cargando”. |
| RNF-04 | **Seguridad:** contraseñas con bcrypt; JWT de acceso de corta duración (15 min) y refresh token (7 días) en cookie httpOnly; validación de toda entrada con Zod; CORS restringido al dominio del front; límite de intentos en login, registro y verificación; cabeceras seguras (helmet); cobertura del OWASP Top 10. |
| RNF-05 | **Control de acceso por roles** (Cliente, Soporte, Administrador) validado en el backend. |
| RNF-06 | **Privacidad:** aceptación de términos y política de privacidad; eliminación de cuenta; datos personales mínimos. |
| RNF-07 | **Observabilidad:** errores de front y back reportados a **Sentry**; logs estructurados en el backend. |
| RNF-08 | **Calidad:** TypeScript estricto en todo el proyecto; ESLint y Prettier; pruebas unitarias en servicios de negocio (licencias, pagos, verificación) con al menos 80% de cobertura (backend y frontend); pruebas e2e de los flujos críticos (registro, alquiler, pago). |
| RNF-09 | **CI/CD:** cada push ejecuta lint y pruebas en GitHub Actions; despliegue automático desde la rama principal. |
| RNF-10 | **Documentación del API** con OpenAPI/Swagger. |
| RNF-11 | **Costo cero:** todas las herramientas deben funcionar en su plan gratuito. |

## 6. Arquitectura y stack

| Capa | Herramienta | Plan gratuito / notas |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript, Tailwind CSS, React Router, TanStack Query | — |
| Lector EPUB | epub.js (vía `react-reader`) | Código abierto |
| Hosting frontend | **Vercel** (Hobby) | Uso personal/no comercial; 100 GB de transferencia al mes |
| Backend | **Node.js + Express + TypeScript**, arquitectura por capas (rutas → controladores → servicios → repositorios), Zod para validación | — |
| ORM | Prisma | — |
| Hosting backend | **Render** (web service free) | 750 h/mes; se duerme tras 15 min sin tráfico (\~1 min en despertar) |
| Base de datos | **PostgreSQL en Neon** | 1 GB por proyecto; se apaga sola sin uso y no expira |
| Archivos | **Supabase Storage** (portadas públicas, EPUB privados con enlaces firmados) | 1 GB, 5 GB de descarga/mes, archivos hasta 50 MB; el proyecto se pausa tras 1 semana sin uso |
| Correos | Resend o Brevo | Cupo gratuito diario suficiente |
| PDF de comprobantes | pdfkit | Código abierto |
| Tarea diaria | **GitHub Actions** programado que llama a `POST /jobs/daily` protegido con un token secreto | Gratis |
| Errores | **Sentry** (`@sentry/react`, `@sentry/node`) | Plan Developer gratis |
| Código y CI | GitHub + GitHub Actions | — |
| Documentación API | Swagger UI (swagger-ui-express) | — |

**Estructura sugerida:** un repositorio con dos carpetas, `frontend/` y `backend/`, o dos repositorios separados. Variables de entorno en cada plataforma; nunca secretos en el código.

## 7. Modelo de datos

Convenciones: nombres en inglés y `snake_case`, claves `uuid`, `created_at` y `updated_at` en todas las tablas, `deleted_at` para borrado lógico donde aplique.

**Identidad**

- `users` (id, email único, password\_hash, full\_name, role `client|support|admin`, status `pending_verification|active|blocked`, email\_verified\_at, terms\_accepted\_at, created\_at, updated\_at, deleted\_at)
- `email_verification_codes` (id, user\_id, code\_hash, expires\_at, attempts, used\_at, created\_at)
- `password_reset_tokens` (id, user\_id, token\_hash, expires\_at, used\_at, created\_at)
- `refresh_tokens` (id, user\_id, token\_hash, expires\_at, revoked\_at, created\_at)

**Catálogo**

- `authors` (id, full\_name, bio, created\_at, updated\_at, deleted\_at)
- `genres` (id, name, slug, created\_at, updated\_at)
- `publishers` (id, name, country, created\_at, updated\_at)
- `books` (id, title, subtitle, isbn13, language, publication\_year, pages, synopsis, publisher\_id, cover\_path, epub\_path, purchase\_price, rental\_price, rental\_days, status `draft|published|archived`, created\_at, updated\_at, deleted\_at)
- `book_authors` (book\_id, author\_id)
- `book_genres` (book\_id, genre\_id)

**Ventas y acceso**

- `orders` (id, user\_id, book\_id, type `purchase|rental`, rental\_days, amount, currency, status `pending|paid|failed|canceled`, created\_at, updated\_at)
- `payments` (id, order\_id, provider `fake`, provider\_reference, card\_last4, status `pending|approved|rejected`, failure\_reason, processed\_at, created\_at)
- `licenses` (id, user\_id, book\_id, order\_id, type `purchase|rental`, starts\_at, expires\_at nulo si es compra, status `active|expired|revoked`, created\_at, updated\_at)
- `receipts` (id, payment\_id, number único, issued\_at)
- `reading_progress` (user\_id, book\_id, location, updated\_at)

**Operación**

- `audit_logs` (id, actor\_user\_id, action, entity\_type, entity\_id, diff\_json, ip, created\_at)
- `settings` (key, value\_json, updated\_at)

**Restricciones e índices clave**

- Una sola licencia `active` por (user\_id, book\_id).
- `payments.provider_reference` único (idempotencia del webhook).
- Índices: `books(status)`, `books(isbn13)`, `licenses(user_id, status)`, `licenses(expires_at)`, `orders(user_id, created_at)`.
- Búsqueda: índice de texto (tsvector o pg\_trgm) sobre `books.title` y `authors.full_name`.

## 8. Flujos principales

1. **Registro:** formulario → se crea usuario `pending_verification` → correo con código → usuario ingresa el código → cuenta `active`.
2. **Alquiler o compra:** detalle del libro → elegir compra o alquiler → checkout (orden `pending`) → pago simulado → webhook interno → pago `approved` → orden `paid` → licencia creada → comprobante emitido y enviado → “Mi biblioteca”.
3. **Lectura:** “Mi biblioteca” → abrir libro → backend valida licencia y entrega enlace firmado → lector abre el EPUB en la última posición guardada.
4. **Vencimiento:** GitHub Actions llama a la tarea diaria → avisos de “vence mañana” → licencias vencidas pasan a `expired` → correo de vencido.
5. **Pago rechazado:** pago `rejected` → orden `failed` → pantalla con motivo y opción de reintentar con otra tarjeta.

## 9. Plan de entregas

| Entrega | Contenido | Duración estimada (medio tiempo) |
| --- | --- | --- |
| **MVP 1: Catálogo** | Proyecto montado y desplegado, login de admin, CRUD de catálogo, catálogo público responsive | 3 a 4 semanas |
| **MVP 2: Cuentas y lectura** | Registro con código de verificación, recuperar contraseña, perfil, compra y alquiler sin pago, Mi biblioteca, lector EPUB, vencimiento diario | 3 a 4 semanas |
| **MVP 3: Pagos simulados y comprobantes** | Checkout, pago simulado, webhook, Mis pagos, comprobante PDF, correos de pago y vencimiento, Sentry, ventas en el panel | 3 a 4 semanas |
| **MVP 4: Panel de administración** | Dashboard, usuarios y roles, revocar licencias, auditoría, CSV, configuración, modo oscuro | 2 a 3 semanas |
| **Versión 2: Fidelización** | Reseñas y valoraciones, lista de deseos, recomendaciones por género y autor, varios idiomas, cupones | Por definir |
| **Versión 3: Suscripciones** | Planes con beneficios, niveles de cliente según uso | Por definir |
| **Futuro** | Pasarela real en sandbox, formato PDF, 2FA, libros físicos (sucursales, ejemplares, mora, envíos), recomendaciones personalizadas, chat | Por definir |

Cada MVP tiene su propio documento con historias de usuario y criterios de aceptación.

## 10. Glosario

- **EPUB:** formato estándar y abierto de libro digital; el texto se adapta al tamaño de la pantalla.
- **Licencia:** registro que da a un usuario acceso a un libro, permanente (compra) o con vencimiento (alquiler).
- **Enlace firmado:** URL temporal que permite descargar un archivo privado solo durante unos minutos.
- **Webhook:** aviso automático que un sistema envía a otro cuando ocurre un evento (por ejemplo, “pago aprobado”).
- **Idempotencia:** procesar el mismo evento varias veces produce el mismo resultado que procesarlo una sola vez.
- **Comprobante de pago:** documento que certifica un pago; no reemplaza una factura electrónica.
- **JWT:** token firmado que identifica al usuario en cada petición al API.
