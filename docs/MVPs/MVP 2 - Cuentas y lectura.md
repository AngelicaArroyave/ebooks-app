# MVP 2: Cuentas y lectura

Dec 17, 2026 · @Angelica

Parte de *Requerimientos v2: Plataforma de alquiler y venta de ebooks*. Duración estimada: 3 a 4 semanas a medio tiempo. Requiere el MVP 1 terminado.

## Objetivo

Que un cliente pueda crear su cuenta verificando un código por correo, obtener libros (todavía sin pago), leerlos en el navegador y perder el acceso cuando vence el alquiler.

**Demo al cerrar:** un usuario se registra, ingresa el código que le llegó al correo, alquila un libro por 1 día (configurado para la demo), lo lee desde el celular, cierra y retoma en la misma página; al día siguiente ya no puede abrirlo.

## Alcance

- Requerimientos: RF-AUT-01 a RF-AUT-07, RF-BIB-01 a RF-BIB-05 (sin pago), RF-LEC-01 a RF-LEC-04, RF-NOT-01, RF-SIS-01 (solo vencer).
- En este MVP, Comprar y Alquilar otorgan el acceso directamente, sin pago. En el MVP 3 se inserta el pago en medio.

## Historias de usuario

### HU-2.1 Registrarme

Como visitante, quiero crear una cuenta para poder comprar y alquilar libros.

```gherkin
Escenario: Registro correcto
  Cuando ingresa nombre, correo, contraseña válida y acepta términos y política de privacidad
  Entonces se crea su cuenta en estado pending_verification
  Y recibe un correo con un código de 6 dígitos
  Y es llevado a la pantalla "Ingresa tu código"

Escenario: Correo ya registrado
  Cuando usa un correo existente
  Entonces ve un mensaje genérico y no se revela si la cuenta existe

Escenario: Contraseña débil
  Cuando la contraseña tiene menos de 8 caracteres o no tiene letras y números
  Entonces ve el requisito que no cumple
```

### HU-2.2 Verificar mi cuenta con el código

Como usuario nuevo, quiero ingresar el código que recibí para activar mi cuenta.

```gherkin
Escenario: Código correcto
  Cuando ingresa el código dentro de los 15 minutos
  Entonces su cuenta pasa a active y queda con sesión iniciada

Escenario: Código incorrecto
  Cuando ingresa un código equivocado
  Entonces ve "Código incorrecto" y los intentos restantes

Escenario: Demasiados intentos
  Dado que falló 5 veces
  Entonces el código se invalida y debe pedir uno nuevo

Escenario: Código vencido
  Cuando ingresa el código después de 15 minutos
  Entonces ve "El código venció" y la opción de pedir otro
```

### HU-2.3 Reenviar el código

```gherkin
Escenario: Reenvío
  Cuando pide un nuevo código
  Entonces recibe uno nuevo y el anterior deja de servir

Escenario: Espera mínima
  Cuando pide otro antes de 60 segundos
  Entonces el botón muestra la cuenta regresiva

Escenario: Iniciar sesión sin verificar
  Dado una cuenta pending_verification
  Cuando inicia sesión
  Entonces es llevado a la pantalla del código
```

### HU-2.4 Iniciar y cerrar sesión

```gherkin
Escenario: Login de cliente
  Dado una cuenta active
  Cuando ingresa credenciales correctas
  Entonces accede y la sesión se mantiene al recargar

Escenario: Cuenta bloqueada
  Dado una cuenta blocked
  Entonces no puede iniciar sesión y ve un mensaje para contactar a soporte

Escenario: Cerrar sesión
  Cuando cierra sesión
  Entonces el refresh token se revoca
```

### HU-2.5 Recuperar mi contraseña

```gherkin
Escenario: Solicitud
  Cuando ingresa su correo en "Olvidé mi contraseña"
  Entonces siempre ve "Si el correo existe, te enviamos un enlace"
  Y si existe, recibe un enlace válido por 30 minutos y de un solo uso

Escenario: Nueva contraseña
  Cuando abre el enlace y define una contraseña válida
  Entonces puede iniciar sesión con ella y se cierran sus otras sesiones
```

### HU-2.6 Gestionar mi perfil y mi cuenta

```gherkin
Escenario: Editar perfil
  Cuando cambia su nombre
  Entonces se guarda y se refleja en la interfaz

Escenario: Cambiar contraseña
  Cuando ingresa su contraseña actual y una nueva válida
  Entonces la contraseña se actualiza

Escenario: Eliminar cuenta
  Cuando confirma la eliminación escribiendo su correo
  Entonces su nombre y correo se anonimizan, sus sesiones se cierran y no puede volver a entrar
```

### HU-2.7 Comprar o alquilar un libro (sin pago)

Como cliente, quiero obtener un libro para leerlo.

```gherkin
Escenario: Alquilar
  Dado un cliente verificado sin licencia sobre el libro
  Cuando pulsa Alquilar y confirma
  Entonces se crea una orden y una licencia de tipo rental que vence en los días del libro

Escenario: Comprar
  Cuando pulsa Comprar y confirma
  Entonces se crea una licencia de tipo purchase sin fecha de vencimiento

Escenario: Extender alquiler
  Dado un alquiler vigente que vence el día 10
  Cuando vuelve a alquilar por 14 días
  Entonces el vencimiento pasa al día 24

Escenario: Ya comprado
  Dado que compró el libro
  Entonces el detalle muestra "Ya es tuyo" y no ofrece Alquilar ni Comprar

Escenario: Comprar con alquiler vigente
  Dado un alquiler vigente
  Cuando compra el libro
  Entonces el alquiler se cierra y queda la licencia permanente

Escenario: Visitante
  Dado un visitante sin sesión
  Cuando pulsa Alquilar
  Entonces es llevado al login y luego regresa al libro
```

### HU-2.8 Ver mi biblioteca

```gherkin
Escenario: Biblioteca
  Cuando abre "Mi biblioteca"
  Entonces ve sus libros comprados y alquilados
  Y en los alquilados ve "Quedan N días" o "Vence hoy"
  Y los vencidos aparecen en una sección aparte con opción de volver a alquilar
```

### HU-2.9 Leer un libro en el navegador

```gherkin
Escenario: Abrir libro
  Dado una licencia vigente
  Cuando pulsa Leer
  Entonces el backend valida la licencia y entrega un enlace firmado que vence en 5 minutos
  Y el lector abre el EPUB con índice de capítulos y tamaño de letra ajustable

Escenario: Sin licencia o vencida
  Cuando intenta abrir el lector de un libro sin licencia vigente
  Entonces el API responde 403 y ve la opción de alquilar o comprar

Escenario: Enlace reutilizado
  Cuando alguien usa el enlace firmado después de 5 minutos
  Entonces el archivo no se descarga

Escenario: Retomar lectura
  Dado que leyó hasta el capítulo 3
  Cuando vuelve a abrir el libro desde otro dispositivo
  Entonces el lector abre en el capítulo 3
```

### HU-2.10 Vencimiento automático

```gherkin
Escenario: Tarea diaria
  Dado un alquiler con expires_at en el pasado
  Cuando corre la tarea de las 8:00 a.m.
  Entonces la licencia pasa a expired

Escenario: Endpoint protegido
  Cuando alguien llama a POST /jobs/daily sin el token secreto
  Entonces recibe 401
```

## Tareas técnicas

- Migraciones: `email_verification_codes`, `password_reset_tokens`, `refresh_tokens`, `orders`, `licenses`, `reading_progress`.
- Servicio de correo (Resend o Brevo) con plantillas de código de verificación y recuperación.
- Códigos y tokens guardados con hash; límites de intentos por IP y por usuario.
- `LicenseService` con las reglas RN-LIC-01 a RN-LIC-06 y pruebas unitarias de cada una.
- Endpoint `GET /books/:id/read-url` que valida la licencia y genera el enlace firmado de Supabase Storage.
- Lector con `react-reader` (epub.js); guardar la posición (CFI) cada vez que cambia de página, con debounce.
- Workflow de GitHub Actions programado (`cron: '0 13 * * *'`, 8:00 a.m. en Colombia) que llama a `POST /jobs/daily` con el token en un secret.
- Pruebas e2e: registro y verificación, alquilar y leer.

## Definición de terminado

- Todas las historias cumplen sus criterios en el entorno desplegado.
- Cobertura de al menos 80% en servicios de autenticación y licencias.
- Documentados en Swagger los nuevos endpoints.
