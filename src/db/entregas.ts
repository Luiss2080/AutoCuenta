/** Entrega diaria (HU-02): carga del día, registro, corrección y borrado. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { motivoNoEditarLiquidado } from '../lib/gastos';
import { asignacionesVigentes, type Asignacion } from './asignaciones';

export type Entrega = {
  id: number;
  asignacion_id: number;
  fecha: string;
  pactado: number;
  entregado: number;
  producido: number | null;
  libre: number;
  nota: string | null;
  liquidacion_id: number | null;
  registrado_por: string | null;
};

export type FilaDelDia = Asignacion & { entrega: Entrega | null };

const COLUMNAS = 'e.id, e.asignacion_id, e.fecha, e.pactado, e.entregado, e.producido, e.libre, e.nota, e.liquidacion_id, e.registrado_por';

/** Asignaciones vigentes del día con su entrega (si ya se registró). */
export async function cargaDelDia(db: SQLiteDatabase, fecha: string): Promise<FilaDelDia[]> {
  const [asignaciones, entregas] = await Promise.all([asignacionesVigentes(db, fecha), db.getAllAsync<Entrega>(`SELECT ${COLUMNAS} FROM entregas e WHERE e.fecha = ?`, fecha)]);
  const porAsignacion = new Map(entregas.map((e) => [e.asignacion_id, e]));
  return asignaciones.map((a) => ({ ...a, entrega: porAsignacion.get(a.id) ?? null }));
}

export function obtenerEntrega(db: SQLiteDatabase, asignacionId: number, fecha: string): Promise<Entrega | null> {
  return db.getFirstAsync<Entrega>(`SELECT ${COLUMNAS} FROM entregas e WHERE e.asignacion_id = ? AND e.fecha = ?`, asignacionId, fecha);
}

export type DatosEntrega = { asignacion_id: number; fecha: string; pactado: number; entregado: number; producido: number | null; libre: boolean; nota: string | null; usuario: string };

/** Registra o corrige la entrega del día (una por asignación y fecha). Lo liquidado no se cambia (RP-05). */
export async function guardarEntrega(db: SQLiteDatabase, d: DatosEntrega, hoy: string): Promise<void> {
  if (d.fecha > hoy) throw new Error('No se puede registrar la entrega de un día que todavía no llegó');
  const a = await db.getFirstAsync<{ desde: string; hasta: string | null }>('SELECT desde, hasta FROM asignaciones WHERE id = ?', d.asignacion_id);
  if (!a) throw new Error('La asignación ya no existe');
  if (d.fecha < a.desde || (a.hasta && d.fecha > a.hasta)) throw new Error('Ese día el chofer no tenía asignado este vehículo');
  const previa = await obtenerEntrega(db, d.asignacion_id, d.fecha);
  const bloqueo = motivoNoEditarLiquidado(previa?.liquidacion_id, 'Esta entrega');
  if (bloqueo) throw new Error(bloqueo);
  const valores = [d.libre ? 0 : d.pactado, d.libre ? 0 : d.entregado, d.libre ? null : d.producido, d.libre ? 1 : 0, d.nota?.trim() || null, d.usuario] as const;
  if (previa) await db.runAsync('UPDATE entregas SET pactado = ?, entregado = ?, producido = ?, libre = ?, nota = ?, registrado_por = ? WHERE id = ?', ...valores, previa.id);
  else
    await db.runAsync(
      'INSERT INTO entregas (pactado, entregado, producido, libre, nota, registrado_por, asignacion_id, fecha, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ...valores,
      d.asignacion_id,
      d.fecha,
      new Date().toISOString(),
    );
}

export async function borrarEntrega(db: SQLiteDatabase, id: number): Promise<void> {
  const e = await db.getFirstAsync<{ liquidacion_id: number | null }>('SELECT liquidacion_id FROM entregas WHERE id = ?', id);
  const bloqueo = motivoNoEditarLiquidado(e?.liquidacion_id, 'Esta entrega');
  if (bloqueo) throw new Error(bloqueo);
  await db.runAsync('DELETE FROM entregas WHERE id = ?', id);
}

/** Marca como día libre todas las asignaciones del día que no tienen entrega (RP-02). */
export async function marcarLibresPendientes(db: SQLiteDatabase, fecha: string, usuario: string, hoy: string): Promise<number> {
  const filas = (await cargaDelDia(db, fecha)).filter((f) => !f.entrega);
  for (const f of filas) await guardarEntrega(db, { asignacion_id: f.id, fecha, pactado: 0, entregado: 0, producido: null, libre: true, nota: null, usuario }, hoy);
  return filas.length;
}

export type EntregaConVehiculo = Entrega & { placa: string; turno: string; vehiculo_id: number };

export function entregasDeChofer(db: SQLiteDatabase, choferId: number, desde = '0000-01-01', hasta = '9999-12-31'): Promise<EntregaConVehiculo[]> {
  return db.getAllAsync<EntregaConVehiculo>(
    `SELECT ${COLUMNAS}, v.placa, a.turno, a.vehiculo_id FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id JOIN vehiculos v ON v.id = a.vehiculo_id
     WHERE a.conductor_id = ? AND e.fecha >= ? AND e.fecha <= ? ORDER BY e.fecha DESC, e.id DESC`,
    choferId,
    desde,
    hasta,
  );
}

export function entregasDeVehiculo(db: SQLiteDatabase, vehiculoId: number, limite = 30): Promise<(Entrega & { chofer: string; turno: string })[]> {
  return db.getAllAsync(
    `SELECT ${COLUMNAS}, c.nombre AS chofer, a.turno FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id JOIN conductores c ON c.id = a.conductor_id
     WHERE a.vehiculo_id = ? ORDER BY e.fecha DESC, e.id DESC LIMIT ?`,
    vehiculoId,
    limite,
  );
}
