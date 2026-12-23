# Pantallas a diseñar

Inventario de pantallas de la plataforma de compra y alquiler de ebooks, derivado de *Requerimientos v2* y de los MVP 1 a 4. Sirve como insumo para diseñar en Claude Design.

Convenciones: diseño **mobile first** (base 360 px) y versión escritorio (1280 px). Textos de interfaz en español. Precios en COP enteros, sin decimales (por ejemplo, `$ 24.900`). Cada pantalla indica su MVP y las historias de usuario (HU) que cubre.

## 0. Prompt inicial para Claude Design

Pega este texto al abrir el proyecto y luego pide las pantallas por grupos (A, B, C…), usando las secciones de este documento como detalle.

```text
Diseña una plataforma web responsive para comprar y alquilar ebooks EPUB y leerlos en el navegador. Es un proyecto ficticio de portafolio, con libros de dominio público.

Idioma de la interfaz: español (Colombia). Precios en pesos colombianos enteros, sin decimales (ej. $ 24.900).

Audiencias:
1. Clientes: exploran el catálogo, compran o alquilan, leen y ven sus pagos.
2. Equipo (Soporte y Administrador): panel para gestionar catálogo, ventas, usuarios y reportes.

Estilo: lectura y librería moderna. Cálido, sobrio y legible; que se sienta como una librería digital cuidada, no como un SaaS genérico. Portadas de libros como protagonistas. Tipografía con serif para títulos y sans legible para interfaz. Una paleta con un color de acento principal y neutros cálidos. Esquinas suavemente redondeadas, sombras sutiles.

Requisitos de diseño:
- Mobile first desde 360 px de ancho, sin scroll horizontal; versión escritorio a 1280 px.
- Define los tokens de color para modo claro y oscuro desde el sistema de diseño, pero diseña las pantallas solo en modo claro hasta que te pida el modo oscuro.
- Accesibilidad: contraste AA, foco visible, áreas táctiles de 44 px mínimo, texto alternativo en portadas.
- Estados en cada pantalla: cargando (esqueletos), vacío, error y éxito.
- Un aviso de “cargando, el servidor está despertando” cuando la API tarda hasta 1 minuto.

Trabajaremos por etapas (una por MVP). Ahora entrégame solo el sistema de diseño (colores claro/oscuro, tipografía, espaciado, botones, campos de formulario, tarjeta de libro, etiquetas de estado, tablas, modales, avisos) y un conjunto de componentes. Luego te pediré las pantallas de cada etapa.
```

Prompts de seguimiento sugeridos, uno por grupo:

Usa los prompts por etapa de la sección 0.1.

## 0.1 Diseño por etapas (una por MVP)

Cada etapa se diseña en una conversación o página de Claude Design, reutilizando el sistema de diseño de la etapa 0. Diseña la etapa N cuando vayas a implementar el MVP N, o antes si prefieres tener todo listo. Los códigos (A1, C3…) son los de la sección 3.

| Etapa | Qué incluye | Pantallas | Aprox. |
| --- | --- | --- | --- |
| 0. Base | Sistema de diseño y componentes globales (sección 2) | tokens, componentes | 1 sesión |
| 1. MVP 1 Catálogo | Catálogo público y panel de catálogo | A1, A2, A3 (variante visitante), F1 a F6, I2, I3 | 12 |
| 2. MVP 2 Cuentas y lectura | Registro, verificación, perfil, biblioteca, lector | B1 a B6, C1, C5, D1 a D4, E2, E3, I4, A3 (variantes con sesión) | 18 |
| 3. MVP 3 Pagos | Checkout, pago simulado, mis pagos, comprobante, ventas | C2, C3, C4, C6, E1, E4 a E6, G1, G2 (C1 deja de usarse) | 10 |
| 4. MVP 4 Panel | Dashboard, usuarios, auditoría, configuración, modo oscuro | H1 a H7, I1 (oscuro de todo lo anterior) | 8 + oscuro |

Notas:
- El modo oscuro es del MVP 4 (HU-4.8): en las etapas 1 a 3 diseña solo en claro; en la etapa 4 pide la variante oscura de todo.
- A3 se diseña en la etapa 1 con botones que invitan a iniciar sesión (HU-1.7) y se completa en la etapa 2 con sus estados (“Ya es tuyo”, “Alquilado hasta X”).
- C1 (confirmar sin pago) es transitoria: si quieres ahorrar trabajo, sáltala y diseña directamente C2 a C4 en la etapa 3.

### Prompts por etapa

**Etapa 0, base.** Usa el prompt de la sección 0 y revisa el sistema de diseño antes de seguir.

**Etapa 1, MVP 1.**

```text
Usando el sistema de diseño ya definido, diseña la etapa 1 (catálogo), en modo claro, móvil (360 px) y escritorio (1280 px):

Web pública:
- Catálogo con cuadrícula de libros (1 a 2 columnas en móvil), buscador, filtros por género, autor, idioma y rango de precio (en móvil, en panel desplegable) y paginación de 12 en 12.
- Resultados de búsqueda y estado sin resultados ("No encontramos libros" con enlace para limpiar).
- Detalle del libro para visitante: portada, sinopsis, autores, géneros, editorial, año, idioma, páginas, ISBN, precio de compra, precio y días de alquiler, y botones Comprar y Alquilar que invitan a iniciar sesión.

Panel de administración (barra lateral en escritorio, menú desplegable en móvil):
- Login del panel.
- Listado de libros con filtro por estado y acciones editar, publicar y archivar.
- Formulario de libro con carga de portada y EPUB (vista previa, progreso, error de archivo inválido) y errores junto al campo.
- CRUD de autores, géneros y editoriales con una sola plantilla, incluido el aviso al eliminar un registro en uso.

Incluye estados de carga, vacío y error, la pantalla 404 y el aviso "el servidor está despertando".
```

**Etapa 2, MVP 2.**

```text
Usando el sistema de diseño y las pantallas de las etapas anteriores, diseña la etapa 2 (cuentas y lectura), en modo claro, móvil y escritorio:

- Registro con requisitos de contraseña y casillas de términos y privacidad.
- "Ingresa tu código": 6 casillas, intentos restantes, cuenta regresiva de 60 s para reenviar; estados correcto, incorrecto, vencido y demasiados intentos.
- Iniciar sesión (errores genéricos, cuenta bloqueada, demasiados intentos), olvidé mi contraseña y nueva contraseña (incluye enlace vencido).
- Perfil y cuenta: editar nombre, cambiar contraseña y eliminar cuenta con modal que pide escribir el correo.
- Detalle del libro con sesión iniciada, en sus variantes: sin licencia, alquilado hasta una fecha, "Ya es tuyo". Modal de confirmación de compra o alquiler (incluye el aviso de extender un alquiler y de que comprar cierra el alquiler).
- Mi biblioteca: comprados, alquilados ("Quedan N días" o "Vence hoy") y vencidos con opción de volver a alquilar; estado vacío.
- Lector EPUB a pantalla completa, pensado para móvil, con índice de capítulos, ajustes de tamaño de letra, progreso y pantalla "sin acceso" con opción de alquilar o comprar.
- Plantillas de correo: código de verificación y recuperar contraseña.
- Páginas de términos y política de privacidad.
```

**Etapa 3, MVP 3.**

```text
Usando el sistema de diseño y las etapas anteriores, diseña la etapa 3 (pagos simulados y comprobantes), en modo claro, móvil y escritorio:

- Checkout: libro, tipo ("Alquiler por 14 días"), fecha de vencimiento estimada, valor en COP y botón "Ir a pagar".
- Pago simulado: formulario de tarjeta (número, nombre, vencimiento, CVV) con franja visible de entorno de pruebas y las tarjetas de prueba (4242 aprueba, 0002 rechaza, 0005 queda pendiente). Errores junto al campo.
- Resultado del pago en tres variantes: aprobado (con botones Leer y descargar comprobante), rechazado ("fondos insuficientes" y reintentar) y procesando (se actualiza sola).
- Mis pagos: fecha, libro, tipo, valor y estado, con botón de descargar comprobante.
- Comprobante de pago en PDF (número CP-000123, datos del cliente, libro, tipo, valor, tarjeta terminada en XXXX, referencia y la leyenda "Comprobante de pago. No es una factura electrónica").
- Correos: pago aprobado, alquiler por vencer y alquiler vencido.
- Panel: listado de ventas con filtros por fecha, estado y tipo, y detalle de orden con pago, historial de estados y descarga del comprobante.
- Pantalla de error inesperado amigable.
```

**Etapa 4, MVP 4.**

```text
Usando el sistema de diseño y las etapas anteriores, diseña la etapa 4 (panel de administración), en móvil y escritorio:

- Dashboard: selector de periodo (hoy, 7 días, 30 días, personalizado), tarjetas de ingresos, compras, alquileres y usuarios nuevos, gráfica de ingresos por día, top 5 de más vendidos y más alquilados, y alquileres que vencen en 3 días.
- Usuarios: búsqueda y filtros por rol, estado y fecha; detalle con licencias, órdenes y pagos; modales para bloquear (con motivo), cambiar rol (con aviso de último administrador) y revocar licencia (con motivo).
- Auditoría: tabla filtrable por usuario, entidad, acción y fecha, con detalle del antes y después.
- Exportar CSV de ventas por rango de fechas.
- Configuración general: moneda, días de alquiler por defecto y datos del comprobante con vista previa.
- Menú del panel distinto para Soporte y Administrador.

Después, entrega la variante en modo oscuro de TODAS las pantallas de las etapas 1 a 4, incluido el lector EPUB, y el interruptor de tema.
```

## 1. Mapa de navegación

```text
Público        /                 Catálogo
               /libros/:id       Detalle
Auth           /registro, /verificar, /ingresar, /olvide-contrasena, /restablecer
Cliente        /biblioteca, /leer/:id, /perfil, /pagos, /checkout/:orderId, /pago/:orderId/resultado
Panel          /admin/ingresar, /admin (dashboard), /admin/libros, /admin/autores,
               /admin/generos, /admin/editoriales, /admin/ventas, /admin/usuarios,
               /admin/auditoria, /admin/configuracion
```

Rutas orientativas; las definitivas se fijan al implementar cada HU.

## 2. Componentes globales (diseñar primero)

| Componente | Notas |
| --- | --- |
| Encabezado público | Logo, buscador, enlaces Catálogo / Mi biblioteca, botón Ingresar o menú de usuario, interruptor de tema. En móvil: menú hamburguesa. |
| Pie de página | Términos, política de privacidad, aviso “Proyecto ficticio de portafolio”. |
| Tarjeta de libro | Portada, título, autor, precio de compra y de alquiler. Variante con etiqueta de estado (“Ya es tuyo”, “Quedan N días”, “Vencido”). |
| Etiquetas de estado | Libro: borrador, publicado, archivado. Pago: pendiente, aprobado, rechazado. Orden: pendiente, pagada, fallida, cancelada. Licencia: activa, vencida, revocada. Usuario: pendiente de verificación, activo, bloqueado. |
| Formularios | Campo con error junto al campo, contraseña con requisitos, código de 6 dígitos, carga de archivo con vista previa. |
| Feedback | Esqueletos de carga, estados vacíos, avisos (toast), modal de confirmación, banner “servidor despertando”. |
| Paginación | De 12 en 12 en el catálogo. |
| Pantalla de error | Error 404 y error inesperado amigable (Sentry, HU-3.9). |
| Aviso de pruebas | Franja visible “Entorno de pruebas, no se realiza ningún cobro real”. |

## 3. Pantallas

### Grupo A. Catálogo público (MVP 1)

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| A1 | Catálogo (inicio) | Cuadrícula de libros (1 a 2 columnas en móvil), buscador, filtros por género, autor, idioma y rango de precio, paginación de 12 en 12. Filtros en panel desplegable en móvil. | 1.5, 1.8 |
| A2 | Resultados de búsqueda | Búsqueda por título, autor o ISBN con coincidencia parcial. Estado sin resultados: “No encontramos libros” y enlace para limpiar. | 1.6 |
| A3 | Detalle del libro | Portada, sinopsis, autores, géneros, editorial, año, idioma, páginas, ISBN, precio de compra, precio y días de alquiler, botones Comprar y Alquilar. Variantes según el usuario: visitante (invita a iniciar sesión), sin licencia, alquilado hasta X, “Ya es tuyo”. | 1.7, 2.7 |

### Grupo B. Cuenta y autenticación (MVP 2)

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| B1 | Registro | Nombre, correo, contraseña con requisitos visibles, casillas de términos y privacidad. | 2.1 |
| B2 | Ingresa tu código | 6 casillas, intentos restantes, cuenta regresiva de 60 s para reenviar. Estados: correcto, incorrecto, vencido, demasiados intentos. | 2.2, 2.3 |
| B3 | Iniciar sesión | Correo, contraseña, enlace “Olvidé mi contraseña”. Errores genéricos (“Correo o contraseña incorrectos”), cuenta bloqueada con mensaje de soporte, demasiados intentos. | 2.4 |
| B4 | Olvidé mi contraseña | Campo de correo y mensaje fijo “Si el correo existe, te enviamos un enlace”. | 2.5 |
| B5 | Nueva contraseña | Contraseña nueva con requisitos. Estado de enlace vencido o ya usado. | 2.5 |
| B6 | Perfil y cuenta | Editar nombre, cambiar contraseña, zona de peligro “Eliminar cuenta” con modal que pide escribir el correo. | 2.6 |

### Grupo C. Compra, alquiler y biblioteca (MVP 2 y 3)

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| C1 | Confirmar compra o alquiler | Modal o página del MVP 2 (sin pago): resumen y botón de confirmar. Se reemplaza por C2 en el MVP 3. Incluye aviso de extensión de alquiler vigente y de que comprar cierra el alquiler. | 2.7 |
| C2 | Checkout (resumen de la orden) | Libro, tipo (“Alquiler por 14 días”), fecha de vencimiento estimada, valor en COP, botón “Ir a pagar”. | 3.1 |
| C3 | Pago simulado | Formulario de tarjeta (número, nombre, vencimiento, CVV), aviso de entorno de pruebas con las tarjetas de prueba (4242 aprueba, 0002 rechaza, 0005 pendiente). Errores junto al campo. | 3.2 |
| C4 | Resultado del pago | Tres variantes: aprobado (con acceso a leer y comprobante), rechazado (“fondos insuficientes” y reintentar), procesando (se actualiza sola). | 3.2 |
| C5 | Mi biblioteca | Sección de libros comprados y alquilados (“Quedan N días” o “Vence hoy”), sección aparte de vencidos con acción de volver a alquilar. Estado vacío. | 2.8 |
| C6 | Mis pagos | Lista o tabla con fecha, libro, tipo, valor y estado, del más reciente al más antiguo; botón “Descargar comprobante” en los aprobados. | 3.4, 3.5 |

### Grupo D. Lector EPUB (MVP 2 y 4)

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| D1 | Lector | Pantalla completa, barra superior (volver, título, índice, ajustes), contenido del libro, progreso, navegación entre páginas. Usable con una mano en móvil. Retoma en la última posición. | 2.9 |
| D2 | Índice de capítulos | Panel lateral o inferior. | 2.9 |
| D3 | Ajustes de lectura | Tamaño de letra y tema claro, oscuro (y sepia opcional). | 2.9, 4.8 |
| D4 | Sin acceso | Libro sin licencia o vencida: mensaje y opciones de alquilar o comprar. | 2.9 |

### Grupo E. Documentos y correos (MVP 2 y 3)

| # | Pieza | Contenido clave | HU |
| --- | --- | --- | --- |
| E1 | Comprobante de pago (PDF) | Número `CP-000123`, fecha, datos del cliente, libro, tipo y días, valor, tarjeta terminada en XXXX, referencia, leyenda “Comprobante de pago. No es una factura electrónica”. | 3.5 |
| E2 | Correo: código de verificación | Código de 6 dígitos y vigencia de 15 minutos. | 2.1 |
| E3 | Correo: recuperar contraseña | Botón de enlace, vigencia de 30 minutos. | 2.5 |
| E4 | Correo: pago aprobado | Resumen y comprobante adjunto. | 3.6 |
| E5 | Correo: alquiler por vencer | Aviso un día antes y enlace para extender. | 3.6 |
| E6 | Correo: alquiler vencido | Enlaces para alquilar de nuevo o comprar. | 3.6 |

### Grupo F. Panel: acceso y catálogo (MVP 1)

Navegación del panel: barra lateral en escritorio y menú desplegable en móvil. Las opciones cambian según el rol (ver sección 4).

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| F1 | Login del panel | Correo y contraseña, errores genéricos y de límite de intentos. | 1.1 |
| F2 | Acceso denegado | Redirección o mensaje 403 para quien no tiene rol o permiso. | 1.1, 4.3 |
| F3 | Listado de libros | Tabla con portada, título, autores, precios, estado, acciones. Filtro por estado y búsqueda. Acciones: editar, publicar, archivar. | 1.3, 1.4 |
| F4 | Crear y editar libro | Formulario con título, subtítulo, autores (selector múltiple), géneros, editorial, idioma, año, páginas, ISBN, sinopsis, precio de compra, precio y días de alquiler. Carga de portada (JPG, PNG, WebP, hasta 2 MB) y EPUB (hasta 50 MB) con vista previa, progreso y error de archivo inválido. Errores junto al campo. | 1.3 |
| F5 | Publicar y archivar | Confirmación y bloqueo al publicar sin EPUB o sin portada. | 1.4 |
| F6 | Autores, géneros y editoriales | Tres listados con alta y edición en modal o página. Mensaje al eliminar un registro en uso (“lo usan N libros”). Se puede resolver con una sola plantilla de CRUD. | 1.2 |

### Grupo G. Panel: ventas (MVP 3)

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| G1 | Ventas (órdenes y pagos) | Tabla con cliente, libro, tipo, valor, estado y fecha. Filtros por fecha, estado y tipo. | 3.8 |
| G2 | Detalle de orden | Datos de la orden, pago asociado, historial de estados, descarga del comprobante. | 3.8 |

### Grupo H. Panel: gestión y reportes (MVP 4)

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| H1 | Dashboard | Selector de periodo (hoy, 7 días, 30 días, personalizado), tarjetas de ingresos, compras, alquileres y usuarios nuevos, gráfica de ingresos por día, top 5 vendidos y alquilados, alquileres que vencen en 3 días. | 4.1 |
| H2 | Usuarios | Búsqueda por nombre o correo, filtros por rol, estado y fecha de registro. | 4.2 |
| H3 | Detalle de usuario | Datos, licencias, órdenes y pagos. Acciones: bloquear (con motivo), desbloquear, cambiar rol, revocar licencia (con motivo). | 4.2, 4.3, 4.4 |
| H4 | Modales de acción | Bloquear, cambiar rol (con aviso de último administrador) y revocar licencia. | 4.2 a 4.4 |
| H5 | Auditoría | Tabla filtrable por usuario, entidad, acción y fecha; detalle con el antes y después del cambio, IP y fecha. | 4.5 |
| H6 | Exportar reportes | Selector de rango de fechas y botón “Exportar CSV de ventas”. Puede vivir dentro de G1. | 4.6 |
| H7 | Configuración general | Moneda, días de alquiler por defecto, datos del comprobante con vista previa. | 4.7 |

### Grupo I. Transversales

| # | Pantalla | Contenido clave | HU |
| --- | --- | --- | --- |
| I1 | Modo oscuro | Variante oscura de todas las pantallas y botón para cambiar el tema (preferencia del sistema o elección manual). | 4.8 |
| I2 | Error 404 y error inesperado | Pantalla amigable con acción de volver. | 3.9 |
| I3 | Servidor despertando | Mensaje de carga en la primera petición lenta. | RNF-03 |
| I4 | Términos y política de privacidad | Páginas de texto simples. | 2.1 |

## 4. Permisos por rol en el panel

Define qué opciones del menú ve cada rol.

| Opción | Soporte | Administrador |
| --- | --- | --- |
| Dashboard | Sí | Sí |
| Libros, autores, géneros, editoriales | No | Sí |
| Ventas (órdenes y pagos) | Sí | Sí |
| Usuarios (ver, bloquear, desbloquear) | Sí | Sí |
| Cambiar roles y revocar licencias | No | Sí |
| Auditoría | No | Sí |
| Exportar CSV | Sí | Sí |
| Configuración | No | Sí |

## 5. Orden sugerido de diseño

Sigue las etapas de la sección 0.1 en orden: 0, 1, 2, 3 y 4. Dentro de cada etapa, primero las pantallas públicas o de cliente y luego las del panel. Reutiliza tablas, formularios y modales ya definidos.

## 6. Prototipo a validar

Flujo de punta a punta para revisar la coherencia entre pantallas: A1 → A3 → B1 → B2 → C2 → C3 → C4 (aprobado) → C5 → D1. Variante: C3 con tarjeta rechazada → C4 (rechazado) → reintentar.

## 7. Total

Unas 40 pantallas y piezas, sin contar variantes de estado, tema oscuro ni versión móvil y de escritorio.
