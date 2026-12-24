/** Vehículos de la flota (HU-01): ficha, alta, edición, baja, favoritos y borrado con sus datos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { normalizarPlaca } from '../lib/flota';
import { VIGENTE_EN } from './sql';

export type Vehiculo = {
  id: number;
  placa: string;
  modelo: string;
  anio: number | null;
  tipo: string;
  color: string | null;
  cuota: number;
  seguro_vence: string | null;
  revision_vence: string | null;
  favorito: number;
  activo: number;
  nota: string | null;
};

export type VehiculoResumen = Vehiculo & {
  /** Choferes vigentes hoy, separados por coma (null si no tiene). */
  choferes: string | null;
  entregado_mes: number;
  gastos_dueno_mes: number;
};

const COLUMNAS = 'v.id, v.placa, v.modelo, v.anio, v.tipo, v.color, v.cuota, v.seguro_vence, v.revision_vence, v.favorito, v.activo, v.nota';

export const MENSAJE_PLACA_EXISTE = 'Ya hay un vehículo con esa placa';

/** Todos los vehículos con su chofer actual y lo del mes (desde `mes`, AAAA-MM-01). */
export function listarVehiculos(db: SQLiteDatabase, hoy: string, mes: string): Promise<VehiculoResumen[]> {
  return db.getAllAsync<VehiculoResumen>(
    `SELECT ${COLUMNAS},
      (SELECT GROUP_CONCAT(c.nombre, ', ') FROM asignaciones a JOIN conductores c ON c.id = a.conductor_id WHERE a.vehiculo_id = v.id AND ${VIGENTE_EN('a')}) AS choferes,
      COALESCE((SELECT SUM(e.entregado) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.vehiculo_id = v.id AND e.fecha >= ? AND e.fecha <= ?), 0) AS entregado_mes,
      COALESCE((SELECT SUM(m.monto) FROM movimientos m WHERE m.vehiculo_id = v.id AND m.tipo = 'gasto' AND m.a_cargo_conductor = 0 AND m.fecha >= ? AND m.fecha <= ?), 0) AS gastos_dueno_mes
     FROM vehiculos v ORDER BY v.activo DESC, v.favorito DESC, v.placa`,
    hoy,
    hoy,
    mes,
    hoy,
    mes,
    hoy,
  );
}

export function obtenerVehiculo(db: SQLiteDatabase, id: number): Promise<Vehiculo | null> {
  return db.getFirstAsync<Vehiculo>(`SELECT ${COLUMNAS} FROM vehiculos v WHERE v.id = ?`, id);
}

export type DatosVehiculo = Omit<Vehiculo, 'id' | 'favorito' | 'activo'>;

/** Crea o actualiza el vehículo; la placa no se repite (UNIQUE). Devuelve el id. */
export async function guardarVehiculo(db: SQLiteDatabase, d: DatosVehiculo, id?: number): Promise<number> {
  const placa = normalizarPlaca(d.placa);
  const otro = await db.getFirstAsync<{ id: number }>('SELECT id FROM vehiculos WHERE placa = ? AND id IS NOT ?', placa, id ?? null);
  if (otro) throw new Error(MENSAJE_PLACA_EXISTE);
  const valores = [placa, d.modelo.trim(), d.anio, d.tipo, d.color?.trim() || null, d.cuota, d.seguro_vence, d.revision_vence, d.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE vehiculos SET placa = ?, modelo = ?, anio = ?, tipo = ?, color = ?, cuota = ?, seguro_vence = ?, revision_vence = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO vehiculos (placa, modelo, anio, tipo, color, cuota, seguro_vence, revision_vence, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ...valores,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function cambiarFavoritoVehiculo(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE vehiculos SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

/** Dar de baja: deja de aparecer para asignar y termina sus asignaciones vigentes ese día. */
export async function cambiarActivoVehiculo(db: SQLiteDatabase, id: number, activo: boolean, hoy: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE vehiculos SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
    if (!activo) await db.runAsync('UPDATE asignaciones SET hasta = ? WHERE vehiculo_id = ? AND hasta IS NULL', hoy, id);
  });
}

/** Cuántos registros se borran junto con el vehículo (para avisar antes). */
export async function contarDatosVehiculo(db: SQLiteDatabase, id: number): Promise<{ entregas: number; gastos: number; liquidadas: number }> {
  const r = await db.getFirstAsync<{ entregas: number; gastos: number; liquidadas: number }>(
    `SELECT (SELECT COUNT(*) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.vehiculo_id = ?1) AS entregas,
      (SELECT COUNT(*) FROM movimientos WHERE vehiculo_id = ?1) AS gastos,
      (SELECT COUNT(*) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.vehiculo_id = ?1 AND e.liquidacion_id IS NOT NULL) AS liquidadas`,
    id,
  );
  return r ?? { entregas: 0, gastos: 0, liquidadas: 0 };
}

/** Borra el vehículo con sus asignaciones, entregas y gastos (en cascada, en una transacción). */
export async function borrarVehiculo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM entregas WHERE asignacion_id IN (SELECT id FROM asignaciones WHERE vehiculo_id = ?)', id);
    await db.runAsync('DELETE FROM asignaciones WHERE vehiculo_id = ?', id);
    await db.runAsync('DELETE FROM movimientos WHERE vehiculo_id = ?', id);
    await db.runAsync('DELETE FROM vehiculos WHERE id = ?', id);
  });
}
