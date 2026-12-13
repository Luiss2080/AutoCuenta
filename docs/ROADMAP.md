# Roadmap de AutoCuenta

> Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.
- **Usuario:** Dueños de taxis, micros y motos de reparto.
- **Duración estimada:** 31 días (45 tareas, ~186 horas).
- **Servidor:** no se necesita.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 7 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 8 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando asigno un chofer a un vehículo, queda el historial de asignaciones; cuando registro la entrega del día, veo la diferencia con lo pactado; cuando registro un gasto y quién lo asume, se descuenta del dueño o del chofer.

### Hito 3 — Diferenciador
**Demo:** Cuando hay faltante o doy un adelanto, el saldo se acumula hasta pagarse; cuando genero la liquidación del período, sale un PDF con entregas, descuentos y saldo; cuando abro el reporte mensual, ganancia es entregas menos gastos del dueño.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Vehículos y choferes; HU-02 Entrega diaria; HU-03 Gastos.
- **Depende de:** fase 1.
- **Duración:** 7 días, 41.5 horas.
- **Entregables:**
  - Vehículos y choferes: Fichas de vehículo y chofer
  - Entrega diaria: Carga del día
  - Gastos: Gastos del vehículo
- **Criterio de salida:**
  - HU-01: queda el historial de asignaciones.
  - HU-02: veo la diferencia con lo pactado.
  - HU-03: se descuenta del dueño o del chofer.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Deudas y adelantos; HU-05 Comprobante de liquidación; HU-06 Ganancia por vehículo.
- **Depende de:** fase 2.
- **Duración:** 8 días, 48.5 horas.
- **Entregables:**
  - Deudas y adelantos: Cuenta del chofer
  - Comprobante de liquidación: Vista previa y compartir
  - Ganancia por vehículo: Ranking de vehículos
- **Criterio de salida:**
  - HU-04: el saldo se acumula hasta pagarse.
  - HU-05: sale un PDF con entregas, descuentos y saldo.
  - HU-06: ganancia es entregas menos gastos del dueño.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
