# MVP 3: Pagos simulados y comprobantes

Dec 17, 2026 · @Angelica

Parte de *Requerimientos v2: Plataforma de alquiler y venta de ebooks*. Duración estimada: 3 a 4 semanas a medio tiempo. Requiere el MVP 2 terminado.

## Objetivo

Insertar un proceso de pago simulado, pero realista, entre “Comprar/Alquilar” y el acceso al libro; emitir comprobantes en PDF; enviar correos de pago y de vencimiento; y conectar Sentry.

**Demo al cerrar:** un cliente alquila un libro, paga con la tarjeta de prueba 4242, recibe el correo con el comprobante y lo ve en su biblioteca. Luego intenta con la tarjeta 0002, ve el rechazo y reintenta.

## Alcance

- Requerimientos: RF-BIB-01 a RF-BIB-03 (con pago), RF-PAG-01 a RF-PAG-07, RF-NOT-02 a RF-NOT-04, RF-ADM-03, RF-ADM-04, RF-SIS-01 (correos), RF-SIS-02, RNF-07.
- Reglas: RN-PAG-01 a RN-PAG-05, RN-COM-01 a RN-COM-03, RN-PRE-03.

## Cómo funciona el pago simulado

1. El cliente confirma en el checkout. El backend crea una orden `pending` con el precio copiado y un pago `pending`.
2. El front muestra la pantalla “Pago simulado” con un formulario de tarjeta (número, nombre, vencimiento, CVV) y un aviso visible de que es un entorno de pruebas.
3. El front envía los datos al `FakePaymentProvider` del backend, que decide el resultado según el final del número de tarjeta: **4242** aprueba, **0002** rechaza por fondos insuficientes, **0005** queda pendiente unos segundos y luego aprueba, cualquier otra rechaza.
4. El proveedor simulado envía un **webhook interno firmado** (HMAC) a `POST /payments/webhook`, igual que una pasarela real.
5. El webhook actualiza el pago y la orden; si se aprobó, crea la licencia y el comprobante y envía el correo. Si llega dos veces, no duplica nada.
6. El front consulta el estado y muestra el resultado.

Todo detrás de la interfaz `PaymentProvider` (`createPayment`, `verifyWebhook`), para poder cambiarlo por el sandbox de Mercado Pago en el futuro.

## Historias de usuario

### HU-3.1 Revisar mi orden antes de pagar

```gherkin
Escenario: Checkout de alquiler
  Cuando pulsa Alquilar en un libro
  Entonces ve libro, tipo "Alquiler por 14 días", fecha de vencimiento estimada y valor en COP
  Y un botón "Ir a pagar"
```

### HU-3.2 Pagar con tarjeta de prueba

```gherkin
Escenario: Pago aprobado
  Cuando paga con una tarjeta terminada en 4242
  Entonces ve "Pago aprobado", el libro aparece en su biblioteca y puede leerlo

Escenario: Pago rechazado
  Cuando paga con una tarjeta terminada en 0002
  Entonces ve "Pago rechazado: fondos insuficientes" y la opción de reintentar
  Y no se crea licencia

Escenario: Pago pendiente
  Cuando paga con una tarjeta terminada en 0005
  Entonces ve "Procesando pago" y la pantalla se actualiza sola al aprobarse

Escenario: Datos inválidos
  Cuando la fecha de vencimiento está en el pasado o el CVV no tiene 3 dígitos
  Entonces ve el error junto al campo y no se envía el pago

Escenario: Privacidad de la tarjeta
  Entonces en la base de datos solo quedan los últimos 4 dígitos
```

### HU-3.3 Confirmación por webhook

```gherkin
Escenario: Firma inválida
  Cuando llega un webhook sin firma válida
  Entonces responde 401 y no cambia nada

Escenario: Evento duplicado
  Cuando el mismo evento de aprobación llega dos veces
  Entonces solo existe una licencia y un comprobante
```

### HU-3.4 Ver mis pagos

```gherkin
Escenario: Historial
  Cuando abre "Mis pagos"
  Entonces ve sus pagos con fecha, libro, tipo, valor y estado, del más reciente al más antiguo
```

### HU-3.5 Descargar mi comprobante

```gherkin
Escenario: Descargar
  Dado un pago aprobado
  Cuando pulsa "Descargar comprobante"
  Entonces descarga un PDF con número consecutivo, fecha, sus datos, libro, tipo, valor, tarjeta terminada en XXXX, referencia
  Y la leyenda "Comprobante de pago. No es una factura electrónica"

Escenario: Comprobante ajeno
  Cuando intenta descargar el comprobante de otro usuario
  Entonces recibe 403
```

### HU-3.6 Recibir correos

```gherkin
Escenario: Confirmación de pago
  Cuando un pago se aprueba
  Entonces recibe un correo con el resumen y el comprobante adjunto

Escenario: Por vencer
  Dado un alquiler que vence mañana
  Cuando corre la tarea diaria
  Entonces recibe un aviso con un enlace para extenderlo

Escenario: Vencido
  Cuando su alquiler vence
  Entonces recibe un aviso con un enlace para alquilar de nuevo o comprar
```

### HU-3.7 Limpiar órdenes abandonadas

```gherkin
Escenario: Orden pendiente vieja
  Dado una orden pending con más de 24 horas
  Cuando corre la tarea diaria
  Entonces pasa a canceled
```

### HU-3.8 Ver ventas en el panel

Como administrador o soporte, quiero ver las órdenes y pagos.

```gherkin
Escenario: Listado
  Cuando abre "Ventas"
  Entonces ve las órdenes con cliente, libro, tipo, valor, estado y fecha
  Y puede filtrar por fecha, estado y tipo

Escenario: Detalle
  Cuando abre una orden
  Entonces ve el pago asociado, su historial de estados y puede descargar el comprobante
```

### HU-3.9 Monitorear errores

Como desarrolladora, quiero ver los errores de producción.

```gherkin
Escenario: Error del backend
  Cuando ocurre una excepción no controlada en el API
  Entonces aparece en Sentry con la ruta, el stack trace y el id del usuario (sin datos sensibles)

Escenario: Error del frontend
  Cuando falla un componente en el navegador
  Entonces aparece en Sentry y el usuario ve una pantalla de error amigable
```

## Tareas técnicas

- Migraciones: `payments`, `receipts`; secuencia para el número del comprobante.
- Interfaz `PaymentProvider` y su implementación `FakePaymentProvider`.
- Endpoint `POST /payments/webhook` con verificación HMAC e idempotencia por `provider_reference`.
- Transacción de base de datos al aprobar: pago, orden, licencia y comprobante en un solo paso.
- Generación de PDF con `pdfkit` en `GET /receipts/:id/pdf`.
- Plantillas de correo de confirmación, por vencer y vencido; ampliar la tarea diaria.
- Sentry en front (`@sentry/react`) y back (`@sentry/node`), con DSN en variables de entorno.
- Pruebas unitarias del proveedor simulado y del webhook; e2e del flujo de pago aprobado y rechazado.

## Definición de terminado

- Todas las historias cumplen sus criterios en el entorno desplegado.
- Ningún camino otorga una licencia sin pago aprobado.
- Cobertura de al menos 80% en servicios de pagos y comprobantes.
