/** Choferes (HU-01) y su saldo calculado desde los movimientos (HU-04, RB-05). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { normalizarTelefono } from '../lib/telefono';
import { SALDO_CHOFER, VIGENTE_EN } from './sql';

export type Chofer = { id: number; nombre: string; telefono: string | null; documento: string | null; nota: string | null; activo: number };

export type ChoferResumen = Chofer & {
  saldo: number;
  /** Placa y turno de sus asignaciones vigentes («2345ABC · día»). */
  vehiculos: string | null;
  ultima_entrega: string | null;
  ultima_liquidacion: string | null;
  primera_entrega: string | null;
};

const COLUMNAS = 'c.id, c.nombre, c.telefono, c.documento, c.nota, c.activo';

export const MENSAJE_CHOFER_EXISTE = 'Ya hay un chofer con ese nombre';

export function listarChoferes(db: SQLiteDatabase, hoy: string): Promise<ChoferResumen[]> {
  return db.getAllAsync<ChoferResumen>(
    `SELECT ${COLUMNAS}, ROUND(${SALDO_CHOFER('c')}, 2) AS saldo,
      (SELECT GROUP_CONCAT(v.placa || ' · ' || a.turno, ', ') FROM asignaciones a JOIN vehiculos v ON v.id = a.vehiculo_id WHERE a.conductor_id = c.id AND ${VIGENTE_EN('a')}) AS vehiculos,
      (SELECT MAX(e.fecha) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.conductor_id = c.id) AS ultima_entrega,
      (SELECT MIN(e.fecha) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.conductor_id = c.id) AS primera_entrega,
      (SELECT MAX(l.hasta) FROM liquidaciones l WHERE l.conductor_id = c.id AND l.anulada = 0) AS ultima_liquidacion
     FROM conductores c ORDER BY c.activo DESC, c.nombre COLLATE NOCASE`,
    hoy,
    hoy,
  );
}

export function obtenerChofer(db: SQLiteDatabase, id: number): Promise<Chofer | null> {
  return db.getFirstAsync<Chofer>(`SELECT ${COLUMNAS} FROM conductores c WHERE c.id = ?`, id);
}

export async function saldoChofer(db: SQLiteDatabase, id: number): Promise<number> {
  const r = await db.getFirstAsync<{ s: number }>(`SELECT ROUND(${SALDO_CHOFER('c')}, 2) AS s FROM conductores c WHERE c.id = ?`, id);
  return r?.s ?? 0;
}

export type DatosChofer = { nombre: string; telefono: string | null; documento: string | null; nota: string | null };

export async function guardarChofer(db: SQLiteDatabase, d: DatosChofer, id?: number): Promise<number> {
  const nombre = d.nombre.trim().replace(/\s+/g, ' ');
  const otro = await db.getFirstAsync<{ id: number }>('SELECT id FROM conductores WHERE nombre = ? COLLATE NOCASE AND id IS NOT ?', nombre, id ?? null);
  if (otro) throw new Error(MENSAJE_CHOFER_EXISTE);
  const telefono = d.telefono?.trim() ? normalizarTelefono(d.telefono) : null;
  const valores = [nombre, telefono, d.documento?.trim() || null, d.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE conductores SET nombre = ?, telefono = ?, documento = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO conductores (nombre, telefono, documento, nota, creado_en) VALUES (?, ?, ?, ?, ?)', ...valores, new Date().toISOString());
  return r.lastInsertRowId;
}

/** Dar de baja: termina sus asignaciones vigentes. Su cuenta (deuda o saldo a favor) se conserva. */
export async function cambiarActivoChofer(db: SQLiteDatabase, id: number, activo: boolean, hoy: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE conductores SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
    if (!activo) await db.runAsync('UPDATE asignaciones SET hasta = ? WHERE conductor_id = ? AND hasta IS NULL', hoy, id);
  });
}

/**
 * Borra al chofer y sus datos personales (privacidad): asignaciones, entregas, adelantos, pagos y
 * liquidaciones. Los gastos del vehículo se conservan, sin chofer.
 */
export async function borrarChofer(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE movimientos SET conductor_id = NULL, liquidacion_id = NULL WHERE conductor_id = ?', id);
    await db.runAsync('DELETE FROM entregas WHERE asignacion_id IN (SELECT id FROM asignaciones WHERE conductor_id = ?)', id);
    await db.runAsync('DELETE FROM asignaciones WHERE conductor_id = ?', id);
    await db.runAsync('DELETE FROM saldos WHERE conductor_id = ?', id);
    await db.runAsync('DELETE FROM liquidaciones WHERE conductor_id = ?', id);
    await db.runAsync('DELETE FROM conductores WHERE id = ?', id);
  });
}
