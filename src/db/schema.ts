// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado. No hay `;` dentro de los textos (se parten por sentencia).
export const MIGRACIONES: string[] = [
  `CREATE TABLE vehiculos (id INTEGER PRIMARY KEY AUTOINCREMENT, placa TEXT NOT NULL UNIQUE, modelo TEXT NOT NULL, anio INTEGER, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE conductores (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE asignaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, conductor_id INTEGER NOT NULL REFERENCES conductores(id) ON DELETE CASCADE, desde TEXT NOT NULL, hasta TEXT, porcentaje_conductor REAL NOT NULL DEFAULT 50);
CREATE TABLE movimientos (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, conductor_id INTEGER REFERENCES conductores(id), tipo TEXT NOT NULL, categoria TEXT NOT NULL, monto REAL NOT NULL, a_cargo_conductor INTEGER NOT NULL DEFAULT 0, nota TEXT, fecha TEXT NOT NULL);
CREATE TABLE liquidaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, conductor_id INTEGER NOT NULL REFERENCES conductores(id) ON DELETE CASCADE, desde TEXT NOT NULL, hasta TEXT NOT NULL, total REAL NOT NULL, cerrada INTEGER NOT NULL DEFAULT 0);`,
  // v2 (propuesta): ficha completa del vehículo y del chofer (HU-01), turnos y cuota pactada en la
  // asignación (RP-01), entregas diarias (HU-02), gastos con comprobante (HU-03), adelantos, deudas y
  // pagos (HU-04), detalle de la liquidación (HU-05), favoritos, avisos, reclamos y ajustes.
  `ALTER TABLE vehiculos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'taxi';
ALTER TABLE vehiculos ADD COLUMN color TEXT;
ALTER TABLE vehiculos ADD COLUMN cuota REAL NOT NULL DEFAULT 0;
ALTER TABLE vehiculos ADD COLUMN seguro_vence TEXT;
ALTER TABLE vehiculos ADD COLUMN revision_vence TEXT;
ALTER TABLE vehiculos ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE vehiculos ADD COLUMN nota TEXT;
ALTER TABLE vehiculos ADD COLUMN creado_en TEXT;
ALTER TABLE conductores ADD COLUMN documento TEXT;
ALTER TABLE conductores ADD COLUMN nota TEXT;
ALTER TABLE conductores ADD COLUMN creado_en TEXT;
ALTER TABLE asignaciones ADD COLUMN turno TEXT NOT NULL DEFAULT 'completo';
ALTER TABLE asignaciones ADD COLUMN modalidad TEXT NOT NULL DEFAULT 'cuota';
ALTER TABLE asignaciones ADD COLUMN cuota REAL NOT NULL DEFAULT 0;
ALTER TABLE movimientos ADD COLUMN comprobante TEXT;
ALTER TABLE movimientos ADD COLUMN liquidacion_id INTEGER REFERENCES liquidaciones(id) ON DELETE SET NULL;
ALTER TABLE movimientos ADD COLUMN registrado_por TEXT;
ALTER TABLE movimientos ADD COLUMN creado_en TEXT;
ALTER TABLE liquidaciones ADD COLUMN turno TEXT NOT NULL DEFAULT 'todos';
ALTER TABLE liquidaciones ADD COLUMN pactado REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN faltante REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN sobrante REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN descuentos REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN adelantos REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN pagos REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN saldo_anterior REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN saldo_final REAL NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN dias_libres INTEGER NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN anulada INTEGER NOT NULL DEFAULT 0;
ALTER TABLE liquidaciones ADD COLUMN creado_en TEXT;
ALTER TABLE liquidaciones ADD COLUMN registrado_por TEXT;
CREATE TABLE IF NOT EXISTS entregas (id INTEGER PRIMARY KEY AUTOINCREMENT, asignacion_id INTEGER NOT NULL REFERENCES asignaciones(id) ON DELETE CASCADE, fecha TEXT NOT NULL, pactado REAL NOT NULL DEFAULT 0, entregado REAL NOT NULL DEFAULT 0, producido REAL, libre INTEGER NOT NULL DEFAULT 0, nota TEXT, liquidacion_id INTEGER REFERENCES liquidaciones(id) ON DELETE SET NULL, registrado_por TEXT, creado_en TEXT NOT NULL, UNIQUE (asignacion_id, fecha));
CREATE TABLE IF NOT EXISTS saldos (id INTEGER PRIMARY KEY AUTOINCREMENT, conductor_id INTEGER NOT NULL REFERENCES conductores(id) ON DELETE CASCADE, tipo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL, nota TEXT, liquidacion_id INTEGER REFERENCES liquidaciones(id) ON DELETE SET NULL, registrado_por TEXT, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT, autor TEXT);
CREATE INDEX IF NOT EXISTS idx_asignaciones_vehiculo ON asignaciones (vehiculo_id, hasta);
CREATE INDEX IF NOT EXISTS idx_asignaciones_conductor ON asignaciones (conductor_id, hasta);
CREATE INDEX IF NOT EXISTS idx_entregas_fecha ON entregas (fecha);
CREATE INDEX IF NOT EXISTS idx_entregas_liquidacion ON entregas (liquidacion_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_vehiculo ON movimientos (vehiculo_id, fecha);
CREATE INDEX IF NOT EXISTS idx_movimientos_conductor ON movimientos (conductor_id, fecha);
CREATE INDEX IF NOT EXISTS idx_saldos_conductor ON saldos (conductor_id, fecha);
CREATE INDEX IF NOT EXISTS idx_liquidaciones_conductor ON liquidaciones (conductor_id, desde)`,
];

/** Tablas de datos de una flota, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['vehiculos', 'conductores', 'asignaciones', 'liquidaciones', 'entregas', 'movimientos', 'saldos', 'ajustes', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol (el chofer se enlaza a su ficha) y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, flota TEXT NOT NULL, conductor_id INTEGER, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, avatar TEXT, creado_en TEXT NOT NULL);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL)`,
];
