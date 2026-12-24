/** Liquidación del chofer (HU-05): vista previa, cierre (RP-05), anulación e historial. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { calcularLiquidacion, motivoPeriodoLiquidado, type CalculoLiquidacion, type LiquidacionPrevia } from '../lib/liquidacion';
import { SALDO_CHOFER_ANTES } from './sql';

export type EntregaLiq = { id: number; fecha: string; pactado: number; entregado: number; libre: number; placa: string; turno: string };
export type DescuentoLiq = { id: number; fecha: string; monto: number; categoria: string; placa: string; nota: string | null };
export type SaldoLiq = { id: number; fecha: string; tipo: string; monto: number; nota: string | null };

export type VistaPrevia = { entregas: EntregaLiq[]; descuentos: DescuentoLiq[]; saldos: SaldoLiq[]; calculo: CalculoLiquidacion; bloqueo: string | null };

const filtroTurno = (turno: string) => (turno === 'todos' ? '' : ' AND a.turno = ?');

async function movimientosDelPeriodo(db: SQLiteDatabase, choferId: number, desde: string, hasta: string, turno: string, liquidacion: number | null) {
  const cond = liquidacion == null ? 'IS NULL' : '= ?';
  const extra = liquidacion == null ? [] : [liquidacion];
  const argsTurno = turno === 'todos' ? [] : [turno];
  const entregas = await db.getAllAsync<EntregaLiq>(
    `SELECT e.id, e.fecha, e.pactado, e.entregado, e.libre, v.placa, a.turno FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id JOIN vehiculos v ON v.id = a.vehiculo_id
     WHERE a.conductor_id = ? AND e.fecha >= ? AND e.fecha <= ? AND e.liquidacion_id ${cond}${liquidacion == null ? filtroTurno(turno) : ''} ORDER BY e.fecha, v.placa`,
    choferId,
    desde,
    hasta,
    ...extra,
    ...(liquidacion == null ? argsTurno : []),
  );
  const descuentos = await db.getAllAsync<DescuentoLiq>(
    `SELECT m.id, m.fecha, m.monto, m.categoria, v.placa, m.nota FROM movimientos m JOIN vehiculos v ON v.id = m.vehiculo_id
     WHERE m.tipo = 'gasto' AND m.a_cargo_conductor = 1 AND m.conductor_id = ? AND m.fecha >= ? AND m.fecha <= ? AND m.liquidacion_id ${cond} ORDER BY m.fecha`,
    choferId,
    desde,
    hasta,
    ...extra,
  );
  const saldos = await db.getAllAsync<SaldoLiq>(
    `SELECT id, fecha, tipo, monto, nota FROM saldos WHERE conductor_id = ? AND fecha >= ? AND fecha <= ? AND liquidacion_id ${cond} ORDER BY fecha`,
    choferId,
    desde,
    hasta,
    ...extra,
  );
  return { entregas, descuentos, saldos };
}

export function liquidacionesPrevias(db: SQLiteDatabase, choferId: number): Promise<LiquidacionPrevia[]> {
  return db.getAllAsync<LiquidacionPrevia>('SELECT id, desde, hasta, turno, anulada FROM liquidaciones WHERE conductor_id = ?', choferId);
}

export async function saldoAnterior(db: SQLiteDatabase, choferId: number, desde: string): Promise<number> {
  const r = await db.getFirstAsync<{ s: number }>(`SELECT ROUND(${SALDO_CHOFER_ANTES}, 2) AS s`, choferId, desde);
  return r?.s ?? 0;
}

/** Lo que entraría en la liquidación del período, sin guardar nada. */
export async function vistaPrevia(db: SQLiteDatabase, choferId: number, desde: string, hasta: string, turno: string): Promise<VistaPrevia> {
  const [m, anterior, previas] = await Promise.all([movimientosDelPeriodo(db, choferId, desde, hasta, turno, null), saldoAnterior(db, choferId, desde), liquidacionesPrevias(db, choferId)]);
  const calculo = calcularLiquidacion(m.entregas, m.descuentos, m.saldos, anterior);
  return { ...m, calculo, bloqueo: motivoPeriodoLiquidado({ desde, hasta, turno }, previas) };
}

/** Cierra la liquidación: guarda el resumen y marca cada movimiento para que no se vuelva a sumar (RP-05). */
export async function cerrarLiquidacion(db: SQLiteDatabase, choferId: number, desde: string, hasta: string, turno: string, usuario: string): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const v = await vistaPrevia(db, choferId, desde, hasta, turno);
    if (v.bloqueo) throw new Error(v.bloqueo);
    if (!v.entregas.length && !v.descuentos.length && !v.saldos.length) throw new Error('No hay nada para liquidar en esas fechas.');
    const c = v.calculo;
    const r = await db.runAsync(
      `INSERT INTO liquidaciones (conductor_id, desde, hasta, turno, total, cerrada, pactado, faltante, sobrante, descuentos, adelantos, pagos, saldo_anterior, saldo_final, dias_libres, creado_en, registrado_por)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      choferId,
      desde,
      hasta,
      turno,
      c.entregado,
      c.pactado,
      c.faltante,
      c.sobrante,
      c.descuentos,
      c.adelantos + c.deudas,
      c.pagos,
      c.saldoAnterior,
      c.saldoFinal,
      c.diasLibres,
      new Date().toISOString(),
      usuario,
    );
    id = r.lastInsertRowId;
    for (const e of v.entregas) await db.runAsync('UPDATE entregas SET liquidacion_id = ? WHERE id = ?', id, e.id);
    for (const g of v.descuentos) await db.runAsync('UPDATE movimientos SET liquidacion_id = ? WHERE id = ?', id, g.id);
    for (const s of v.saldos) await db.runAsync('UPDATE saldos SET liquidacion_id = ? WHERE id = ?', id, s.id);
  });
  return id;
}

/** Anula la liquidación: queda en el historial como anulada y sus movimientos se pueden volver a liquidar. */
export async function anularLiquidacion(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE liquidaciones SET anulada = 1 WHERE id = ?', id);
    for (const t of ['entregas', 'movimientos', 'saldos']) await db.runAsync(`UPDATE ${t} SET liquidacion_id = NULL WHERE liquidacion_id = ?`, id);
  });
}

export type Liquidacion = {
  id: number;
  conductor_id: number;
  chofer: string;
  telefono: string | null;
  desde: string;
  hasta: string;
  turno: string;
  total: number;
  pactado: number;
  faltante: number;
  sobrante: number;
  descuentos: number;
  adelantos: number;
  pagos: number;
  saldo_anterior: number;
  saldo_final: number;
  dias_libres: number;
  anulada: number;
  creado_en: string | null;
};

const SELECT_LIQ = `SELECT l.id, l.conductor_id, c.nombre AS chofer, c.telefono, l.desde, l.hasta, l.turno, l.total, l.pactado, l.faltante, l.sobrante, l.descuentos, l.adelantos, l.pagos,
  l.saldo_anterior, l.saldo_final, l.dias_libres, l.anulada, l.creado_en FROM liquidaciones l JOIN conductores c ON c.id = l.conductor_id`;

export function listarLiquidaciones(db: SQLiteDatabase, choferId?: number | null): Promise<Liquidacion[]> {
  if (choferId) return db.getAllAsync<Liquidacion>(`${SELECT_LIQ} WHERE l.conductor_id = ? ORDER BY l.hasta DESC, l.id DESC`, choferId);
  return db.getAllAsync<Liquidacion>(`${SELECT_LIQ} ORDER BY l.hasta DESC, l.id DESC LIMIT 300`);
}

export function obtenerLiquidacion(db: SQLiteDatabase, id: number): Promise<Liquidacion | null> {
  return db.getFirstAsync<Liquidacion>(`${SELECT_LIQ} WHERE l.id = ?`, id);
}

/** Movimientos que entraron en una liquidación cerrada (para volver a generar su PDF). */
export function movimientosDeLiquidacion(db: SQLiteDatabase, l: Liquidacion) {
  return movimientosDelPeriodo(db, l.conductor_id, l.desde, l.hasta, l.turno, l.id);
}
