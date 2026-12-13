# Pantallas — AutoCuenta

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/vehiculos-y-choferes.tsx  (HU-01, propuesta)
├── app/entrega-diaria.tsx  (HU-02, propuesta)
├── app/gastos.tsx  (HU-03, propuesta)
├── app/deudas-y-adelantos.tsx  (HU-04, propuesta)
├── app/comprobante-liquidacion.tsx  (HU-05, propuesta)
└── app/ganancia-vehiculo.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Vehículos y choferes — `app/vehiculos-y-choferes.tsx`

**Qué muestra:** Fichas de vehículo y chofer.

**Objetivo:** saber quién maneja qué.

```
┌──────────────────────────────┐
│ ← Vehículos y choferes       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** asigno un chofer a un vehículo → queda el historial de asignaciones.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un vehículo no tiene dos choferes a la vez.» |

### HU-02 Entrega diaria — `app/entrega-diaria.tsx`

**Qué muestra:** Carga del día.

**Objetivo:** controlar lo que entrega cada chofer.

```
┌──────────────────────────────┐
│ ← Entrega diaria             │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro la entrega del día → veo la diferencia con lo pactado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un día libre se marca y no genera deuda.» |

### HU-03 Gastos — `app/gastos.tsx`

**Qué muestra:** Gastos del vehículo.

**Objetivo:** repartir bien los costos.

```
┌──────────────────────────────┐
│ ← Gastos                     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro un gasto y quién lo asume → se descuenta del dueño o del chofer.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se descuenta dos veces el mismo gasto.» |

### HU-04 Deudas y adelantos — `app/deudas-y-adelantos.tsx`

**Qué muestra:** Cuenta del chofer.

**Objetivo:** llevar el saldo de cada chofer.

```
┌──────────────────────────────┐
│ ← Deudas y adelantos         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** hay faltante o doy un adelanto → el saldo se acumula hasta pagarse.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un pago no supera la deuda.» |

### HU-05 Comprobante de liquidación — `app/comprobante-liquidacion.tsx`

**Qué muestra:** Vista previa y compartir.

**Objetivo:** cerrar cuentas sin discusión.

```
┌──────────────────────────────┐
│ ← Comprobante de liquidación │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** genero la liquidación del período → sale un PDF con entregas, descuentos y saldo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un período ya liquidado no se vuelve a sumar.» |

### HU-06 Ganancia por vehículo — `app/ganancia-vehiculo.tsx`

**Qué muestra:** Ranking de vehículos.

**Objetivo:** decidir qué vehículo conviene.

```
┌──────────────────────────────┐
│ ← Ganancia por vehículo      │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro el reporte mensual → ganancia es entregas menos gastos del dueño.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un vehículo sin movimientos muestra cero.» |

