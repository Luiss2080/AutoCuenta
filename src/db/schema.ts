// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final.
export const MIGRACIONES: string[] = [
  `CREATE TABLE vehiculos (id INTEGER PRIMARY KEY AUTOINCREMENT, placa TEXT NOT NULL UNIQUE, modelo TEXT NOT NULL, anio INTEGER, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE conductores (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE asignaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, conductor_id INTEGER NOT NULL REFERENCES conductores(id) ON DELETE CASCADE, desde TEXT NOT NULL, hasta TEXT, porcentaje_conductor REAL NOT NULL DEFAULT 50);
CREATE TABLE movimientos (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, conductor_id INTEGER REFERENCES conductores(id), tipo TEXT NOT NULL, categoria TEXT NOT NULL, monto REAL NOT NULL, a_cargo_conductor INTEGER NOT NULL DEFAULT 0, nota TEXT, fecha TEXT NOT NULL);
CREATE TABLE liquidaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, conductor_id INTEGER NOT NULL REFERENCES conductores(id) ON DELETE CASCADE, desde TEXT NOT NULL, hasta TEXT NOT NULL, total REAL NOT NULL, cerrada INTEGER NOT NULL DEFAULT 0);`,
];

export const TABLAS = ['vehiculos', 'conductores', 'asignaciones', 'movimientos', 'liquidaciones'] as const;
