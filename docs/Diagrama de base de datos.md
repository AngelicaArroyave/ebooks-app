# Diagrama de base de datos

Vista visual del esquema de la base de datos (PostgreSQL en Neon) para entender cómo se conectan las piezas del proyecto.

> Fuente de verdad: `docs/Guia de configuracion del proyecto.md`, sección 6. Si este diagrama y la guía difieren, manda la guía. Actualiza este archivo cuando cambie el esquema.

Son 17 tablas. No se crean todas el primer día: cada MVP agrega las suyas con su propia migración (ver la tabla del final).

## Diagrama entidad-relación

Los nombres son los de la base (`snake_case`). En Prisma van en `camelCase` con `@map`. Montos en pesos colombianos enteros.

```mermaid
erDiagram
    users ||--o{ email_verification_codes : "verifica correo"
    users ||--o{ password_reset_tokens : "recupera clave"
    users ||--o{ refresh_tokens : "sesiones"
    users ||--o{ orders : "compra o alquila"
    users ||--o{ licenses : "posee"
    users ||--o{ reading_progress : "lee"
    users |o--o{ audit_logs : "actor"

    publishers |o--o{ books : "edita"
    books ||--o{ book_authors : ""
    authors ||--o{ book_authors : ""
    books ||--o{ book_genres : ""
    genres ||--o{ book_genres : ""

    books ||--o{ orders : "se vende en"
    books ||--o{ licenses : "da acceso a"
    books ||--o{ reading_progress : "se lee en"

    licenses |o--o{ orders : "compra inicial y extensiones"
    orders ||--o{ payments : "intentos de pago"
    payments ||--o| receipts : "recibo si se aprueba"

    users {
        uuid id PK
        varchar email UK
        text password_hash
        varchar full_name
        Role role "CLIENT por defecto"
        UserStatus status "PENDING_VERIFICATION por defecto"
        timestamp email_verified_at "nullable"
        timestamp terms_accepted_at "nullable"
        varchar blocked_reason "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at "nullable, borrado logico"
    }

    email_verification_codes {
        uuid id PK
        uuid user_id FK
        text code_hash
        int attempts
        timestamp expires_at
        timestamp used_at "nullable"
        timestamp created_at
    }

    password_reset_tokens {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamp expires_at
        timestamp used_at "nullable"
        timestamp created_at
    }

    refresh_tokens {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        varchar user_agent "nullable"
        timestamp expires_at
        timestamp revoked_at "nullable"
        timestamp created_at
    }

    authors {
        uuid id PK
        varchar full_name
        text bio "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at "nullable, borrado logico"
    }

    genres {
        uuid id PK
        varchar name UK
        varchar slug UK
        timestamp created_at
        timestamp updated_at
    }

    publishers {
        uuid id PK
        varchar name UK
        varchar country "nullable"
        timestamp created_at
        timestamp updated_at
    }

    books {
        uuid id PK
        varchar title
        varchar subtitle "nullable"
        char isbn13 UK "nullable"
        varchar language "codigo ISO: es, en, fr"
        int publication_year "nullable"
        int pages "nullable"
        text synopsis
        uuid publisher_id FK "nullable"
        text cover_path "nullable"
        text epub_path "nullable"
        int epub_size_bytes "nullable"
        int purchase_price "COP"
        int rental_price "COP"
        int rental_days "14 por defecto"
        BookStatus status "DRAFT por defecto"
        timestamp published_at "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at "nullable, borrado logico"
    }

    book_authors {
        uuid book_id PK, FK
        uuid author_id PK, FK
        int position "orden de aparicion"
    }

    book_genres {
        uuid book_id PK, FK
        uuid genre_id PK, FK
    }

    orders {
        uuid id PK
        uuid user_id FK
        uuid book_id FK
        uuid license_id FK "nullable, se asigna al pagar"
        OrderType type "PURCHASE o RENTAL"
        int rental_days "nullable, copia al crear"
        int amount "copia del precio, COP"
        char currency "COP"
        OrderStatus status "PENDING por defecto"
        timestamp paid_at "nullable"
        timestamp created_at
        timestamp updated_at
    }

    payments {
        uuid id PK
        uuid order_id FK
        varchar provider "fake por defecto"
        varchar provider_reference UK
        char card_last4 "nullable, solo 4 digitos"
        varchar card_holder "nullable"
        PaymentStatus status "PENDING por defecto"
        varchar failure_reason "nullable"
        timestamp processed_at "nullable"
        timestamp created_at
        timestamp updated_at
    }

    licenses {
        uuid id PK
        uuid user_id FK
        uuid book_id FK
        OrderType type "PURCHASE o RENTAL"
        timestamp starts_at
        timestamp expires_at "nullable, null = compra permanente"
        LicenseStatus status "ACTIVE por defecto"
        timestamp expiry_notified_at "nullable, aviso vence manana"
        timestamp revoked_at "nullable"
        varchar revoked_reason "nullable"
        timestamp created_at
        timestamp updated_at
    }

    receipts {
        uuid id PK
        uuid payment_id FK, UK
        int number UK "autoincremental, se muestra CP-000123"
        varchar customer_name "copia"
        varchar customer_email "copia"
        varchar book_title "copia"
        OrderType order_type
        int rental_days "nullable"
        int amount
        char currency
        char card_last4 "nullable"
        timestamp issued_at
    }

    reading_progress {
        uuid user_id PK, FK
        uuid book_id PK, FK
        varchar location "CFI de epub.js"
        decimal percentage "nullable"
        timestamp updated_at
    }

    audit_logs {
        uuid id PK
        uuid actor_user_id FK "nullable"
        varchar action "CREATE, UPDATE, DELETE, BLOCK, REVOKE..."
        varchar entity_type
        varchar entity_id "nullable"
        json diff "nullable, before y after"
        varchar ip "nullable"
        timestamp created_at
    }

    settings {
        varchar key PK
        json value
        timestamp updated_at
    }
```

`settings` no tiene relaciones: es una tabla clave-valor de configuración.

## Enums

| Enum | Valores |
| --- | --- |
| `Role` | `CLIENT`, `SUPPORT`, `ADMIN` |
| `UserStatus` | `PENDING_VERIFICATION`, `ACTIVE`, `BLOCKED` |
| `BookStatus` | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| `OrderType` | `PURCHASE`, `RENTAL` |
| `OrderStatus` | `PENDING`, `PAID`, `FAILED`, `CANCELED` |
| `PaymentStatus` | `PENDING`, `APPROVED`, `REJECTED` |
| `LicenseStatus` | `ACTIVE`, `EXPIRED`, `REVOKED` |

## Cómo se conecta todo

Flujo de compra o alquiler:

1. La persona elige un libro (`books`) y se crea una **orden** (`orders`) en `PENDING`. La orden guarda una copia del precio (`amount`) y de los días de alquiler (`rental_days`).
2. Se registra un **pago** (`payments`) contra la orden. Puede haber varios intentos por orden.
3. Con el pago `APPROVED`, la orden pasa a `PAID`, se crea o extiende la **licencia** (`licenses`) y se enlaza en `orders.license_id`. Se emite el **recibo** (`receipts`).
4. En el lector, el backend valida la licencia vigente en cada solicitud antes de entregar el EPUB. La posición de lectura se guarda en `reading_progress`.

Una licencia puede tener varias órdenes: la compra inicial y sus extensiones de alquiler.

Reglas que se ven en el esquema:

- **Acceso:** solo una licencia `ACTIVE` y no vencida (`expires_at` nulo o futuro) permite descargar el EPUB.
- **Precios:** enteros en COP. La orden copia el precio al crearse, así que cambiar el libro después no altera órdenes viejas.
- **Tarjetas:** solo se guarda `card_last4`. Nunca el número completo.
- **Recibos:** guardan copia del nombre, correo y título. Sobreviven si el usuario se anonimiza o el libro cambia.
- **Borrado lógico:** `deleted_at` en `users`, `authors` y `books`.
- **Borrado en cascada:** los tokens y códigos de `users`, y `reading_progress`, se borran con el usuario. Órdenes, pagos, licencias y recibos usan `Restrict`: no se pueden borrar con datos asociados.
- **Auditoría:** `audit_logs.actor_user_id` pasa a `null` si el actor se elimina (`SetNull`).
- **Catálogo:** `book_authors` y `book_genres` son tablas puente (N a M). `book_authors.position` define el orden de los autores.

## Qué MVP crea cada tabla

| Bloque | Tablas | MVP |
| --- | --- | --- |
| Identidad | `users`, `email_verification_codes`, `password_reset_tokens`, `refresh_tokens` | 1 y 2 |
| Catálogo | `authors`, `genres`, `publishers`, `books`, `book_authors`, `book_genres` | 1 |
| Ventas y acceso | `orders`, `payments`, `licenses`, `receipts`, `reading_progress` | 2 y 3 |
| Operación | `audit_logs`, `settings` | 4 |

Además, el MVP 1 agrega índices trigram (`pg_trgm`) sobre `books.title` y `authors.full_name` para la búsqueda por texto (guía, sección 6.1).
