/** Asignaciones chofer–vehículo por turno (HU-01) con la regla RP-01 y su historial. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { chocanTurnos, motivoChoqueAsignacion, seSolapanFechas, type AsignacionBase } from '../lib/flota';
import { VIGENTE_EN } from './sql';

export type Asignacion = AsignacionBase & {
  modalidad: string;
  cuota: number;
  porcentaje_conductor: number;
  placa: string;
  modelo: string;
  tipo: string;
  chofer: string;
  telefono: string | null;
};

const SELECT = `SELECT a.id, a.vehiculo_id, a.conductor_id, a.turno, a.desde, a.hasta, a.modalidad, a.cuota, a.porcentaje_conductor,
  v.placa, v.modelo, v.tipo, c.nombre AS chofer, c.telefono
  FROM asignaciones a JOIN vehiculos v ON v.id = a.vehiculo_id JOIN conductores c ON c.id = a.conductor_id`;

export function asignacionesDeVehiculo(db: SQLiteDatabase, vehiculoId: number): Promise<Asignacion[]> {
  return db.getAllAsync<Asignacion>(`${SELECT} WHERE a.vehiculo_id = ? ORDER BY (a.hasta IS NULL) DESC, a.desde DESC, a.id DESC`, vehiculoId);
}

export function asignacionesDeChofer(db: SQLiteDatabase, choferId: number): Promise<Asignacion[]> {
  return db.getAllAsync<Asignacion>(`${SELECT} WHERE a.conductor_id = ? ORDER BY (a.hasta IS NULL) DESC, a.desde DESC, a.id DESC`, choferId);
}

/** Asignaciones vigentes en una fecha (para la carga del día). */
export function asignacionesVigentes(db: SQLiteDatabase, fecha: string): Promise<Asignacion[]> {
  return db.getAllAsync<Asignacion>(`${SELECT} WHERE ${VIGENTE_EN('a')} ORDER BY v.placa, CASE a.turno WHEN 'dia' THEN 0 WHEN 'completo' THEN 1 ELSE 2 END`, fecha, fecha);
}

export function obtenerAsignacion(db: SQLiteDatabase, id: number): Promise<Asignacion | null> {
  return db.getFirstAsync<Asignacion>(`${SELECT} WHERE a.id = ?`, id);
}

export type NuevaAsignacion = { vehiculo_id: number; conductor_id: number; turno: string; modalidad: string; cuota: number; porcentaje: number; desde: string };

/** Las asignaciones vigentes del vehículo que chocan con la nueva (las que habría que terminar). */
export async function choquesDeVehiculo(db: SQLiteDatabase, n: NuevaAsignacion): Promise<Asignacion[]> {
  const todas = await asignacionesDeVehiculo(db, n.vehiculo_id);
  return todas.filter((a) => a.conductor_id !== n.conductor_id && seSolapanFechas(a.desde, a.hasta, n.desde, null) && chocanTurnos(a.turno, n.turno));
}

/**
 * Crea la asignación. Con `reemplazar`, primero termina el día anterior las que chocan en el vehículo.
 * Revisa RP-01 dentro de la transacción y lanza el mensaje si no se puede.
 */
export async function asignar(db: SQLiteDatabase, n: NuevaAsignacion, reemplazar = false): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    if (reemplazar) {
      for (const a of await choquesDeVehiculo(db, n)) {
        if (a.desde >= n.desde) throw new Error(`La asignación de ${a.chofer} empieza el mismo día o después. Termínala o bórrala desde su historial.`);
        const fin = sumarDias(n.desde, -1);
        await db.runAsync('UPDATE asignaciones SET hasta = ? WHERE id = ?', a.hasta && a.hasta < fin ? a.hasta : fin, a.id);
      }
    }
    const existentes = await db.getAllAsync<AsignacionBase>('SELECT id, vehiculo_id, conductor_id, turno, desde, hasta FROM asignaciones WHERE vehiculo_id = ? OR conductor_id = ?', n.vehiculo_id, n.conductor_id);
    const motivo = motivoChoqueAsignacion({ ...n, hasta: null }, existentes);
    if (motivo) throw new Error(motivo);
    const r = await db.runAsync(
      'INSERT INTO asignaciones (vehiculo_id, conductor_id, turno, modalidad, cuota, porcentaje_conductor, desde) VALUES (?, ?, ?, ?, ?, ?, ?)',
      n.vehiculo_id,
      n.conductor_id,
      n.turno,
      n.modalidad,
      n.cuota,
      n.porcentaje,
      n.desde,
    );
    id = r.lastInsertRowId;
  });
  return id;
}

/** Termina la asignación en `hasta`; no puede terminar antes de su última entrega. */
export async function terminarAsignacion(db: SQLiteDatabase, id: number, hasta: string): Promise<void> {
  const a = await db.getFirstAsync<{ desde: string; ultima: string | null }>('SELECT a.desde, (SELECT MAX(fecha) FROM entregas WHERE asignacion_id = a.id) AS ultima FROM asignaciones a WHERE a.id = ?', id);
  if (!a) throw new Error('La asignación ya no existe');
  if (hasta < a.desde) throw new Error('La fecha de fin no puede ser anterior al inicio');
  if (a.ultima && hasta < a.ultima) throw new Error('Ya hay entregas después de esa fecha. Elige una fecha posterior.');
  await db.runAsync('UPDATE asignaciones SET hasta = ? WHERE id = ?', hasta, id);
}

/** Cambia lo pactado de una asignación vigente (no toca las entregas ya registradas). */
export async function cambiarPacto(db: SQLiteDatabase, id: number, p: { modalidad: string; cuota: number; porcentaje: number }): Promise<void> {
  await db.runAsync('UPDATE asignaciones SET modalidad = ?, cuota = ?, porcentaje_conductor = ? WHERE id = ?', p.modalidad, p.cuota, p.porcentaje, id);
}

/** Solo se borra una asignación sin entregas (si no, se termina). */
export async function borrarAsignacion(db: SQLiteDatabase, id: number): Promise<void> {
  const n = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM entregas WHERE asignacion_id = ?', id);
  if (n?.n) throw new Error('Esta asignación ya tiene entregas: termínala en lugar de borrarla.');
  await db.runAsync('DELETE FROM asignaciones WHERE id = ?', id);
}
