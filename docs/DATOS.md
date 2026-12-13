# Modelo de datos — AutoCuenta

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `vehiculos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| placa | TEXT | Texto |
| modelo | TEXT | Texto |
| anio | INTEGER | Número |
| activo | INTEGER | Número |

### `conductores`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |
| activo | INTEGER | Número |

### `asignaciones`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| vehiculo_id | INTEGER | Referencia a la tabla relacionada |
| conductor_id | INTEGER | Referencia a la tabla relacionada |
| desde | TEXT | Fecha en formato ISO 8601 |
| hasta | TEXT | Fecha en formato ISO 8601 |
| porcentaje_conductor | REAL | Número |

### `movimientos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| vehiculo_id | INTEGER | Referencia a la tabla relacionada |
| conductor_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| categoria | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| a_cargo_conductor | TEXT | Texto |
| nota | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |

### `liquidaciones`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| conductor_id | INTEGER | Referencia a la tabla relacionada |
| desde | TEXT | Fecha en formato ISO 8601 |
| hasta | TEXT | Fecha en formato ISO 8601 |
| total | REAL | Importe en Bs, mayor o igual a 0 |
| cerrada | INTEGER | Número |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Vehículos y choferes

Tabla nueva `choferes`:

```sql
CREATE TABLE choferes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  telefono TEXT
);
```

- `nombre`: texto.
- `telefono`: teléfono con código de país para whatsapp.

Columnas nuevas en `asignaciones`:

```sql
ALTER TABLE asignaciones ADD COLUMN chofer_id INTEGER;
```

- `chofer_id`: referencia a la tabla relacionada.

Regla a respetar: Un vehículo no tiene dos choferes a la vez.

### HU-02 Entrega diaria

Tabla nueva `entregas`:

```sql
CREATE TABLE entregas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asignacion_id INTEGER,
  fecha TEXT,
  pactado REAL,
  entregado REAL
);
```

- `asignacion_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.
- `pactado`: número.
- `entregado`: número.

Regla a respetar: Un día libre se marca y no genera deuda.

### HU-03 Gastos

Tabla nueva `gastos`:

```sql
CREATE TABLE gastos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER,
  monto REAL,
  asume TEXT
);
```

- `vehiculo_id`: referencia a la tabla relacionada.
- `monto`: importe en bs, mayor o igual a 0.
- `asume`: texto.

Regla a respetar: No se descuenta dos veces el mismo gasto.

### HU-04 Deudas y adelantos

Tabla nueva `saldos`:

```sql
CREATE TABLE saldos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chofer_id INTEGER,
  tipo TEXT,
  monto REAL,
  fecha TEXT
);
```

- `chofer_id`: referencia a la tabla relacionada.
- `tipo`: texto.
- `monto`: importe en bs, mayor o igual a 0.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: Un pago no supera la deuda.

### HU-05 Comprobante de liquidación

Columnas nuevas en `liquidaciones`:

```sql
ALTER TABLE liquidaciones ADD COLUMN chofer_id INTEGER;
```

- `chofer_id`: referencia a la tabla relacionada.

Regla a respetar: Un período ya liquidado no se vuelve a sumar.

### HU-06 Ganancia por vehículo

No agrega tablas: se resuelve con una consulta de entregas y gastos.

## 3. Integridad y validaciones
- RP-01: Un vehículo no tiene dos choferes a la vez. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Un día libre se marca y no genera deuda. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: No se descuenta dos veces el mismo gasto. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Un pago no supera la deuda. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Un período ya liquidado no se vuelve a sumar. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: Un vehículo sin movimientos muestra cero. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
