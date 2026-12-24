/** Gastos del vehículo (HU-03) y adelantos, deudas y pagos del chofer (HU-04). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { validarPago } from '../lib/cuenta';
import { motivoNoEditarLiquidado, revisarDuplicado } from '../lib/gastos';
import { saldoChofer } from './choferes';
import { patron } from './sql';

export type Gasto = {
  id: number;
  vehiculo_id: number;
  conductor_id: number | null;
  categoria: string;
  monto: number;
  a_cargo_conductor: number;
  nota: string | null;
  comprobante: string | null;
  fecha: string;
  liquidacion_id: number | null;
  placa: string;
  chofer: string | null;
};

const SELECT = `SELECT m.id, m.vehiculo_id, m.conductor_id, m.categoria, m.monto, m.a_cargo_conductor, m.nota, m.comprobante, m.fecha, m.liquidacion_id, v.placa, c.nombre AS chofer
  FROM movimientos m JOIN vehiculos v ON v.id = m.vehiculo_id LEFT JOIN conductores c ON c.id = m.conductor_id`;

export type FiltroGastos = { vehiculoId?: number | null; categoria?: string | null; asume?: 'dueno' | 'chofer' | null; texto?: string; desde?: string; hasta?: string; limite?: number };

export function listarGastos(db: SQLiteDatabase, f: FiltroGastos = {}): Promise<Gasto[]> {
  const donde = ["m.tipo = 'gasto'"];
  const args: (string | number)[] = [];
  if (f.vehiculoId) {
    donde.push('m.vehiculo_id = ?');
    args.push(f.vehiculoId);
  }
  if (f.categoria) {
    donde.push('m.categoria = ?');
    args.push(f.categoria);
  }
  if (f.asume) {
    donde.push('m.a_cargo_conductor = ?');
    args.push(f.asume === 'chofer' ? 1 : 0);
  }
  if (f.desde) {
    donde.push('m.fecha >= ?');
    args.push(f.desde);
  }
  if (f.hasta) {
    donde.push('m.fecha <= ?');
    args.push(f.hasta);
  }
  if (f.texto?.trim()) {
    donde.push("(v.placa LIKE ? ESCAPE '\\' OR m.nota LIKE ? ESCAPE '\\' OR m.comprobante LIKE ? ESCAPE '\\' OR c.nombre LIKE ? ESCAPE '\\')");
    const p = patron(f.texto);
    args.push(p, p, p, p);
  }
  args.push(f.limite ?? 500);
  return db.getAllAsync<Gasto>(`${SELECT} WHERE ${donde.join(' AND ')} ORDER BY m.fecha DESC, m.id DESC LIMIT ?`, ...args);
}

export function obtenerGasto(db: SQLiteDatabase, id: number): Promise<Gasto | null> {
  return db.getFirstAsync<Gasto>(`${SELECT} WHERE m.id = ?`, id);
}

export type DatosGasto = { vehiculo_id: number; conductor_id: number | null; categoria: string; monto: number; a_cargo_conductor: boolean; nota: string | null; comprobante: string | null; fecha: string; usuario: string };

/** Revisa RP-03 contra los gastos del vehículo (para avisar antes de guardar). */
export async function revisarGasto(db: SQLiteDatabase, d: DatosGasto, id?: number) {
  const otros = await db.getAllAsync<{ id: number; vehiculo_id: number; fecha: string; categoria: string; monto: number; comprobante: string | null }>(
    "SELECT id, vehiculo_id, fecha, categoria, monto, comprobante FROM movimientos WHERE tipo = 'gasto' AND vehiculo_id = ?",
    d.vehiculo_id,
  );
  return revisarDuplicado({ ...d, id }, otros);
}

/** Guarda el gasto. Bloquea el comprobante repetido (RP-03) y no cambia lo ya liquidado. */
export async function guardarGasto(db: SQLiteDatabase, d: DatosGasto, id?: number): Promise<number> {
  if (d.a_cargo_conductor && !d.conductor_id) throw new Error('Elige qué chofer asume el gasto');
  const revision = await revisarGasto(db, d, id);
  if (revision.tipo === 'bloquear') throw new Error(revision.mensaje);
  const valores = [d.vehiculo_id, d.a_cargo_conductor ? d.conductor_id : d.conductor_id ?? null, d.categoria, d.monto, d.a_cargo_conductor ? 1 : 0, d.nota?.trim() || null, d.comprobante?.trim() || null, d.fecha] as const;
  if (id != null) {
    const previo = await obtenerGasto(db, id);
    const bloqueo = motivoNoEditarLiquidado(previo?.liquidacion_id, 'Este gasto');
    if (bloqueo) throw new Error(bloqueo);
    await db.runAsync('UPDATE movimientos SET vehiculo_id = ?, conductor_id = ?, categoria = ?, monto = ?, a_cargo_conductor = ?, nota = ?, comprobante = ?, fecha = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync(
    "INSERT INTO movimientos (vehiculo_id, conductor_id, categoria, monto, a_cargo_conductor, nota, comprobante, fecha, tipo, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'gasto', ?, ?)",
    ...valores,
    d.usuario,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function borrarGasto(db: SQLiteDatabase, id: number): Promise<void> {
  const g = await obtenerGasto(db, id);
  const bloqueo = motivoNoEditarLiquidado(g?.liquidacion_id, 'Este gasto');
  if (bloqueo) throw new Error(bloqueo);
  await db.runAsync('DELETE FROM movimientos WHERE id = ?', id);
}

// ───────────────────────── Adelantos, deudas y pagos ─────────────────────────

export type Saldo = { id: number; conductor_id: number; tipo: string; monto: number; fecha: string; nota: string | null; liquidacion_id: number | null };

export function saldosDeChofer(db: SQLiteDatabase, choferId: number, desde = '0000-01-01', hasta = '9999-12-31'): Promise<Saldo[]> {
  return db.getAllAsync<Saldo>('SELECT id, conductor_id, tipo, monto, fecha, nota, liquidacion_id FROM saldos WHERE conductor_id = ? AND fecha >= ? AND fecha <= ? ORDER BY fecha DESC, id DESC', choferId, desde, hasta);
}

export function gastosDeChofer(db: SQLiteDatabase, choferId: number, desde = '0000-01-01', hasta = '9999-12-31'): Promise<Gasto[]> {
  return db.getAllAsync<Gasto>(`${SELECT} WHERE m.tipo = 'gasto' AND m.a_cargo_conductor = 1 AND m.conductor_id = ? AND m.fecha >= ? AND m.fecha <= ? ORDER BY m.fecha DESC, m.id DESC`, choferId, desde, hasta);
}

export type DatosSaldo = { conductor_id: number; tipo: 'adelanto' | 'deuda' | 'pago'; monto: number; fecha: string; nota: string | null; usuario: string };

/** Registra un adelanto, una deuda o un pago. RP-04: el pago no supera la deuda actual. */
export async function registrarSaldo(db: SQLiteDatabase, d: DatosSaldo, hoy: string): Promise<number> {
  if (d.fecha > hoy) throw new Error('La fecha no puede ser futura');
  if (d.tipo === 'pago') {
    const motivo = validarPago(d.monto, await saldoChofer(db, d.conductor_id));
    if (motivo) throw new Error(motivo);
  }
  const r = await db.runAsync(
    'INSERT INTO saldos (conductor_id, tipo, monto, fecha, nota, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
    d.conductor_id,
    d.tipo,
    d.monto,
    d.fecha,
    d.nota?.trim() || null,
    d.usuario,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function borrarSaldo(db: SQLiteDatabase, id: number): Promise<void> {
  const s = await db.getFirstAsync<{ liquidacion_id: number | null }>('SELECT liquidacion_id FROM saldos WHERE id = ?', id);
  const bloqueo = motivoNoEditarLiquidado(s?.liquidacion_id);
  if (bloqueo) throw new Error(bloqueo);
  await db.runAsync('DELETE FROM saldos WHERE id = ?', id);
}
