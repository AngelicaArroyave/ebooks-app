# MVP 4: Panel de administración

Dec 17, 2026 · @Angelica

Parte de *Requerimientos v2: Plataforma de alquiler y venta de ebooks*. Duración estimada: 2 a 3 semanas a medio tiempo. Requiere el MVP 3 terminado.

## Objetivo

Dar al equipo una vista del negocio y herramientas para gestionar usuarios, roles y licencias, con trazabilidad de lo que se hace en el panel. Cerrar con modo oscuro.

**Demo al cerrar:** el administrador ve en el dashboard los ingresos del mes, bloquea a un usuario, revoca una licencia simulando un reembolso, exporta las ventas a CSV y revisa en la auditoría lo que acaba de hacer.

## Alcance

- Requerimientos: RF-ADM-05 a RF-ADM-11, RF-UX-02.
- Reglas: RN-CTA-01, RN-CTA-02.

## Permisos por rol

| Acción | Soporte | Administrador |
| --- | --- | --- |
| Ver dashboard | Sí | Sí |
| Ver usuarios, órdenes y pagos | Sí | Sí |
| Bloquear y desbloquear usuarios | Sí | Sí |
| Revocar licencias | No | Sí |
| Cambiar roles | No | Sí |
| Gestionar catálogo | No | Sí |
| Ver auditoría | No | Sí |
| Exportar CSV | Sí | Sí |
| Configuración general | No | Sí |

## Historias de usuario

### HU-4.1 Ver el dashboard

```gherkin
Escenario: Indicadores del periodo
  Cuando abre el dashboard
  Entonces ve para el periodo elegido (hoy, 7 días, 30 días, personalizado):
    ingresos totales, número de compras, número de alquileres, usuarios nuevos
  Y una gráfica de ingresos por día
  Y el top 5 de libros más vendidos y más alquilados
  Y la lista de alquileres que vencen en los próximos 3 días
```

### HU-4.2 Gestionar usuarios

```gherkin
Escenario: Buscar
  Cuando busca por nombre o correo
  Entonces ve los usuarios que coinciden con su rol, estado y fecha de registro

Escenario: Detalle
  Cuando abre un usuario
  Entonces ve sus licencias, órdenes y pagos

Escenario: Bloquear
  Cuando bloquea a un usuario indicando un motivo
  Entonces el usuario no puede iniciar sesión y sus sesiones activas se cierran
  Y la acción queda en la auditoría

Escenario: Desbloquear
  Cuando lo desbloquea
  Entonces el usuario puede volver a iniciar sesión
```

### HU-4.3 Asignar roles

```gherkin
Escenario: Cambiar rol
  Dado un administrador
  Cuando cambia el rol de un usuario a support
  Entonces ese usuario accede al panel con los permisos de soporte

Escenario: Último administrador
  Cuando intenta quitar el rol al único administrador
  Entonces el sistema lo impide

Escenario: Soporte sin permiso
  Dado un usuario support
  Cuando intenta cambiar un rol
  Entonces el API responde 403
```

### HU-4.4 Revocar una licencia

```gherkin
Escenario: Revocar
  Cuando revoca una licencia indicando el motivo (por ejemplo "Reembolso")
  Entonces la licencia pasa a revoked y el cliente pierde el acceso de inmediato
  Y la acción queda en la auditoría
```

### HU-4.5 Consultar la auditoría

```gherkin
Escenario: Registro
  Cuando cualquier usuario del panel crea, edita, elimina, bloquea, revoca o cambia un rol
  Entonces se registra quién, qué entidad, qué cambió (antes y después), la IP y la fecha

Escenario: Consulta
  Cuando el administrador abre la auditoría
  Entonces puede filtrar por usuario, entidad, acción y fecha
```

### HU-4.6 Exportar reportes

```gherkin
Escenario: CSV de ventas
  Cuando exporta las ventas de un rango de fechas
  Entonces descarga un CSV con fecha, cliente, libro, tipo, valor, estado y número de comprobante
  Y el archivo abre correctamente en Excel con tildes
```

### HU-4.7 Configuración general

```gherkin
Escenario: Editar configuración
  Cuando cambia los días de alquiler por defecto o los datos que aparecen en el comprobante
  Entonces los nuevos libros y comprobantes usan esos valores
  Y los comprobantes ya emitidos no cambian
```

### HU-4.8 Modo oscuro

```gherkin
Escenario: Preferencia del sistema
  Dado un dispositivo en modo oscuro
  Cuando entra por primera vez
  Entonces la web se muestra en modo oscuro

Escenario: Selección manual
  Cuando cambia el tema con el botón
  Entonces la elección se recuerda en ese navegador
  Y el lector EPUB también respeta el tema
```

## Tareas técnicas

- Endpoints de métricas con consultas agregadas (y caché corta en memoria).
- Gráficas con una librería gratuita (por ejemplo, Recharts).
- Middleware de permisos por acción según la tabla anterior.
- Migraciones: `audit_logs`, `settings`; middleware o servicio que registra la auditoría.
- Exportación CSV con BOM UTF-8 para Excel.
- Tailwind `dark:` con preferencia guardada en `localStorage`; temas del lector.
- Pruebas de permisos por rol en todos los endpoints del panel.

## Definición de terminado

- Todas las historias cumplen sus criterios en el entorno desplegado.
- Cada endpoint del panel tiene una prueba que verifica el 403 para el rol que no debe acceder.
- Con este MVP la plataforma queda completa para la versión 1.
