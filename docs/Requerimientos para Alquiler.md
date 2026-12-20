**Documento de Requerimientos del Sistema para Plataforma de Alquiler de Libros**

**Proyecto:** Plataforma de Alquiler de Libros (Web \+ Panel de Control)

---

**1\. Introducción**

Este documento define el alcance, los requerimientos funcionales y no funcionales, lineamientos de datos y una propuesta de estructura de base de datos para un Sistema de Alquiler de Libros con panel de control administrativo, procesos de alquiler/renovación/devolución, pagos en línea, y funcionalidades de notificación y reportes.

**1.1 Objetivos**

Construir un sistema de gestión moderno e integral para librerías que:

* Optimice la experiencia del cliente (descubrimiento rápido, reservas claras, pagos simples, notificaciones oportunas).  
* Permitir a usuarios buscar, reservar, comprar y alquilar libros digitales.  
* Procesar pagos (alquiler, mora, membresías) de forma segura.  
* Facilitar la operación administrativa (altas/bajas de catálogo, monitoreo de préstamos, reportes).

**1.2 Alcance (v1)**

* Canal Web para clientes.  
* Panel de Control para administradores, bibliotecarios y soporte.(Plataforma inicial, para administrar la base CRUD)  
* Gestión de catálogo, copias, sucursales, alquileres, pagos y notificaciones.  
* Integración con pasarela de pagos y proveedor de almacenamiento de portadas/ebooks.  
* Extensiones opcionales (roadmap): inventario avanzado, proveedores, etiquetas QR, analítica y recomendaciones.

* Permitir tener la aplicación en diferentes idiomas. Internacionalización

* Modo dark/

* Tope máximo por personas para préstamo

**1.3 Actores y Roles**

* **Cliente:** navega catálogo, alquila, paga, renueva, deja reseñas.  
* **Bibliotecario/Operador:** gestiona préstamos, validaciones, devoluciones, multas.  
* **Administrador:** mantiene catálogo, reglas de negocio, usuarios, roles, reportes y auditoría.  
* **Sistema de Pagos:** captura, confirma y notifica transacciones.

---

**2\. Requerimientos Funcionales**

**2.1 Canal Cliente (Web)**

**Catálogo y Búsqueda**

| *Código* | *Requerimiento* |
| ----- | ----- |
| *RC-C01* | Ver listado de libros con filtros (autor, género, idioma, formato, disponibilidad, sucursal). |
| *RC-C02* | Búsqueda por título/autor/ISBN, con sugerencias (autocomplete). |
| *RC-C03* | Ver detalle del libro (sinopsis, autores, géneros, editorial, año, ISBN/ISSN, valoración, reseñas, disponibilidad, portada). |

**Cuenta, Reservas y Alquiler**

* RF-C04: Registro/login (email/contraseña, social login opcional). Verificación de email.  
* RF-C05: Gestión de perfil y direcciones (opcional si hay envíos).  
* RF-C06: **Reserva** de ejemplar y ventana de recogida (configurable por sucursal).  
* RF-C07: **Alquiler** con fechas de inicio/fin y condiciones (mora por atraso, topes por plan).  
* RF-C08: **Renovación** (si no hay reserva en espera y dentro de reglas de negocio).  
* RF-C09: **Devolución** presencial (check-in por operador) o digital (para ebooks/DRM) según formato.

  Nota\* Se podrá visualizar libros, sin necesidad estar registrada

**Pagos y Membresías**

* RF-C10: Pago en plataforma (tarjeta, PSE, billeteras locales), para alquileres, **multas** y **membresías** (planes mensuales/anuales con topes de préstamos y beneficios).  
* RF-C11: Ver historial de pagos y descargas de **comprobantes/facturas (por periodos)**.

**Interacción y Fidelización**

* RF-C12: Reseñar y valorar libros (con moderación y vínculo al préstamo).  
* RF-C13: Recomendaciones básicas ("similares" por género/autor; más tarde ML).  
* RF-C14: Notificaciones (email/PWA push) por reserva lista, vencimiento próximo, mora, confirmación de pago, novedades.

**2.2 Panel de Control (Administración/Operación)**

**Dashboard**

* RF-A01: Resumen: préstamos activos, próximos vencimientos, reservas en cola, moras del día, pagos recientes.

**Gestión de Catálogo**

* RF-A02: CRUD de **Libros** (título, metadatos, portada, archivos digitales) y **Autoras/es**, **Géneros**, **Editoriales**.  
* RF-A03: Gestión de **Ejemplares** (código de barras/QR/RFID, estado: disponible, reservado, prestado, en reparación, perdido; condición física).  
* RF-A04: Gestión de **Sucursales** y cupos por sucursal.  
* RF-A05: Carga masiva (CSV/Excel) y validación.

**Préstamos y Reservas**

* RF-A06: Colas de **reservas** por libro/sucursal; asignación automática/manual.  
* RF-A07: Registrar **entrega** (check-out) y **devolución** (check-in) con lectora QR/código de barras.  
* RF-A08: Calcular **moras** (reglas: tarifa diaria, gracia, tope, exenciones por plan).  
* RF-A09: Renovaciones y bloqueos (por mora, identidad no verificada, etc.).

**Usuarios y Accesos**

* RF-A10: CRUD de usuarios, **roles** (Admin, Operador, Lector) y **permisos** granulares por módulo.  
* RF-A11: Historial de actividad (auditoría: quién hizo qué y cuándo).

**Pagos y Contabilidad**

* RF-A12: Integración con pasarela; conciliación de pagos, reembolsos, notas crédito.  
* RF-A13: Reportes de ingresos por sucursal/plan/periodo. Exportación (CSV/Excel/JSON).

**Configuración de Reglas**

* RF-A14: Parámetros: duración estándar del préstamo, renovaciones permitidas, tarifas de mora, reservas máximas por usuario, planes y beneficios.

**2.3 Integraciones**

* RF-I01: **Pasarela de pagos** (ej.: Wompi/Mercado Pago/Stripe). Webhooks de eventos.  
* RF-I02: **Email** (SMTP/SendGrid) y **PWA Push** (VAPID) para notificaciones.  
* RF-I03: **Almacenamiento** de portadas/ebooks (S3/compatible) y CDN.

---

**3\. Requerimientos No Funcionales (RNF)**

**Rendimiento y Escalabilidad**

* RNF-01: TTFB \< 500 ms en vistas principales; **p95** de API \< 300 ms en lecturas de catálogo.  
* RNF-02: Soportar 1.000 usuarios concurrentes (escalamiento horizontal con caché y colas).

**Disponibilidad y Confiabilidad**

* RNF-03: Disponibilidad objetivo **99.9%** mensual.  
* RNF-04: Backups automáticos (diarios) y **RPO ≤ 24 h, RTO ≤ 2 h**.

**Seguridad y Cumplimiento**

* RNF-05: **OWASP ASVS** nivel 2; protección CSRF/XSS/SQLi, rate limiting, bloqueo por intentos.  
* RNF-06: **RBAC** basado en roles y permisos; **MFA** opcional para panel.  
* RNF-07: Cifrado en tránsito (TLS 1.2+) y en reposo (KMS/volúmenes cifrados).  
* RNF-08: Cumplimiento **PCI DSS SAQ-A** (si se tokenizan pagos), **Habeas Data/GDPR-like** para datos personales.

**Usabilidad y Accesibilidad**

* RNF-09: **Responsive**; **WCAG 2.1 AA** en vistas críticas.

**Observabilidad y Mantenibilidad**

* RNF-10: Logs estructurados, **tracing distribuido**, métricas (SLIs/SLOs), alertas.  
* RNF-11: Cobertura de pruebas mínima: **unit 80%**, **e2e smoke** en flujos críticos.

---

**4\. Requerimientos de Datos y Base de Datos**

**4.1 Motor y Lineamientos**

* **PostgreSQL** como RDBMS principal. Redis para **caché** y **colas**.  
* Convenciones: timestamps created\_at/updated\_at, **soft-delete** (deleted\_at), claves surrogate (uuid) y naturales cuando aplique (ISBN), índices por acceso y FK con ON DELETE apropiado.

**4.2 Modelo de Datos (Propuesta Inicial)**

Nombres en **snake\_case**. Prefijo plural para tablas de dominio.

**Identidad y Accesos**

* users (id, email, password\_hash, full\_name, phone, status, email\_verified\_at, role\_id, created\_at, updated\_at, usuario\_update, fecha\_update)   
* roles (id, key, name); permissions (id, key, name); role\_permissions (role\_id, permission\_id); user\_permissions (user\_id, permission\_id)

**Catálogo Editorial**

* authors (id, full\_name, bio, birth\_year, death\_year, created\_at, updated\_at)  
* publishers (id, name, country, created\_at, updated\_at)  
* genres (id, name, slug, created\_at, updated\_at)  
* books (id, title, subtitle, isbn13, isbn10, language, publication\_year, edition, pages, synopsis, publisher\_id, cover\_url, format (physical\|ebook\|audiobook), created\_at, updated\_at)  
* book\_authors (book\_id, author\_id)  
* book\_genres (book\_id, genre\_id)

**Inventario y Sucursales**

* branches (id, name, code, address, city, opening\_hours, phone, created\_at, updated\_at)  
* copies (id, book\_id, branch\_id, code, state (available\|reserved\|rented\|repair\|lost), condition\_note, shelf\_location, qr\_code, created\_at, updated\_at)

**Reservas y Préstamos**

* holds (id, user\_id, book\_id, branch\_id, position, expires\_at, created\_at)  
  (cola de espera por libro/sucursal)  
* rentals (id, user\_id, branch\_id, start\_date, due\_date, return\_date, status (active\|overdue\|closed\|canceled), plan\_id, created\_at, updated\_at)  
* rental\_items (id, rental\_id, copy\_id, daily\_fee, discount, created\_at, updated\_at)  
* fines (id, rental\_id, amount, reason (late\|damage\|lost), created\_at, settled\_at)

**Pagos y Planes**

* plans (id, name, monthly\_price, yearly\_price, max\_concurrent\_loans, max\_renewals, benefits\_json, created\_at, updated\_at)  
* subscriptions (id, user\_id, plan\_id, status, current\_period\_start, current\_period\_end, cancel\_at, created\_at, updated\_at)  
* payments (id, user\_id, amount, currency, purpose (rental\|fine\|subscription), provider, provider\_charge\_id, status, paid\_at, created\_at)  
* invoices (id, payment\_id, number, pdf\_url, created\_at)

**Experiencia y Comunicación**

* reviews (id, user\_id, book\_id, rating, comment, created\_at, updated\_at, rental\_id)  
  (vincular reseña a un alquiler para control)  
* notifications (id, user\_id, channel (email\|push), template\_key, payload\_json, sent\_at, created\_at)

**Operación y Auditoría**

* audit\_logs (id, actor\_user\_id, action, entity\_type, entity\_id, diff\_json, ip, user\_agent, created\_at)

**Índices sugeridos**

* B-tree: books(isbn13), copies(book\_id, branch\_id, state), holds(book\_id, branch\_id, position)  
* Full-text: books(title, synopsis), authors(full\_name) (PG trigram/TSVector)

**4.3 Reglas y Restricciones Clave**

* Un copy **no puede** estar en más de un rental\_item activo.  
* holds.position mantiene orden FIFO por (book\_id, branch\_id).  
* Renovación bloqueada si hay holds pendientes para el mismo libro.  
* Cálculo de mora: max(0, days\_overdue) \* daily\_fee, con tope configurable.

**4.4 Ciclo de Vida de Datos**

* **Retención** de datos personales según norma local; anonimización bajo solicitud.  
* **Backups**: diarios \+ retención 30 días; pruebas de restauración trimestrales. (INVESTIGAR)

---

**5\. Arquitectura Técnica (Lineamientos)**

**Frontend**: React/Next.js (PWA), i18n, accesibilidad AA, client-side cache (React Query).  
**Backend**: Node.js (NestJS) o Java (Spring Boot) con arquitectura **Hexagonal/Limpia**.  
**API**: REST (OpenAPI) \+ opcional GraphQL para catálogo.  
**Autenticación**: JWT de acceso corto \+ refresh tokens; OAuth opcional.  
**Autorización**: RBAC (roles/permisos).  
**Persistencia**: PostgreSQL \+ Redis (caché/colas, BullMQ/Quartz).  
**Archivos**: S3/compatible \+ CDN.  
**Mensajería**: Webhooks de pagos; colas para notificaciones y recordatorios.  
**Observabilidad**: Logs estructurados, APM/Tracing (OTel), métricas y alertas. 

**CI/CD**: GitHub Actions/GitLab CI, pruebas automatizadas, despliegue Docker/Kubernetes.

**Seguridad**: Helmet, rate-limit, validación DTO, sanitización, secrets en Vault/KMS.

---

**6\. Flujos Clave (Resumidos)**

1. **Búsqueda → Reserva → Retiro → Alquiler → Devolución → Cierre**  
2. **Vencimiento → Cálculo de Mora → Notificación → Pago de Mora → Desbloqueo**  
3. **Suscripción/Plan → Límite de préstamos → Renovaciones**  
4. **Reseña** post-devolución (si el préstamo se cerró sin incidentes)

---

**7\. Testing y Aceptación**

* **Historias de usuario** con criterios Gherkin.  
* **Pruebas**: unitarias (dominio), integración (repos/API), e2e (flujos críticos), pruebas de contrato (pact) con pasarela.  
* **UAT** con scripts y datos semilla (plans, books demo, users demo).

---

**8\. Roadmap (alto nivel)**

* **Fase 1**: Catálogo, identidad, reservas, préstamos, panel básico, notificaciones email.  
* **Fase 2**: Pagos, moras, planes/membresías, PWA push, reportes.  
* **Fase 3**: Recomendaciones avanzadas, analítica, RFID/QR para check-in/out.

---

**9\. Anexos**

* Glosario de términos.  
* Esquemas de API (OpenAPI/Swagger) – a definir en la etapa de diseño técnico.

## **Mejoras posteriores**

1. Cliente único con validación de identidad por medio de Blockchain  
2. Subir los despliegues a un servidor en la nube (AWS) (GCP)   
3. Recomendaciones según los intereses de cada perfil con N8N  
4. Agregar gráficos y estadísticas correspondientes a las ventas según se requieran (mensuales, semanales, anuales, ganancias, pérdidas, etc)  
5. Chat Online entre los usuarios, y proveedores (puede ser con WebSockets)  
6. Sistema de agendamientos de envíos Opcional “en caso tal de dejar la plataforma para alquiler de libros físicos”.  
7. Gestionar inventario multi-sucursal, estados de ejemplares y disponibilidad. Bodegas de almacenamiento de libros  
8. Definir los tipos de membresías ()  
9. Podemos crear una cloud function que se ejecute cada dia a las 8 am, para que corra un proceso donde se le va a evaluar el perfil al cliente para subir de rango o de membresía, también con el uso de la plataforma   
10. Buscar como se manejan las librerías y entender su funcionamiento   
      
       
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
    

