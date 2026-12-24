/** Resúmenes y reportes: inicio, ganancia por vehículo (HU-06), estadísticas y datos de los avisos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { DatosAvisos } from '../lib/avisos';
import { sumarDias, sumarMeses } from '../lib/fechas';
import { rankingGanancia, type FilaGanancia } from '../lib/ganancia';
import { listarChoferes } from './choferes';
import { SALDO_CHOFER, VIGENTE_EN } from './sql';

export type ResumenDia = {
  pactado: number;
  entregado: number;
  faltante: number;
  registradas: number;
  libres: number;
  pendientes: number;
  deudaChoferes: number;
  choferesConDeuda: number;
  vehiculosActivos: number;
  gananciaMes: number;
  gastosMes: number;
};

/** Lo del día y del mes para el Inicio del dueño y del encargado. */
export async function resumenDia(db: SQLiteDatabase, hoy: string): Promise<ResumenDia> {
  const mes = `${hoy.slice(0, 7)}-01`;
  const r = await db.getFirstAsync<ResumenDia>(
    `SELECT
      COALESCE((SELECT SUM(CASE WHEN e.libre = 1 THEN 0 ELSE e.pactado END) FROM entregas e WHERE e.fecha = ?1), 0) AS pactado,
      COALESCE((SELECT SUM(e.entregado) FROM entregas e WHERE e.fecha = ?1), 0) AS entregado,
      COALESCE((SELECT SUM(CASE WHEN e.libre = 0 AND e.entregado < e.pactado THEN e.pactado - e.entregado ELSE 0 END) FROM entregas e WHERE e.fecha = ?1), 0) AS faltante,
      (SELECT COUNT(*) FROM entregas e WHERE e.fecha = ?1 AND e.libre = 0) AS registradas,
      (SELECT COUNT(*) FROM entregas e WHERE e.fecha = ?1 AND e.libre = 1) AS libres,
      (SELECT COUNT(*) FROM asignaciones a WHERE a.desde <= ?1 AND (a.hasta IS NULL OR a.hasta >= ?1) AND NOT EXISTS (SELECT 1 FROM entregas e WHERE e.asignacion_id = a.id AND e.fecha = ?1)) AS pendientes,
      COALESCE((SELECT SUM(s) FROM (SELECT ${SALDO_CHOFER('c')} AS s FROM conductores c) WHERE s > 0), 0) AS deudaChoferes,
      (SELECT COUNT(*) FROM (SELECT ${SALDO_CHOFER('c')} AS s FROM conductores c) WHERE s > 0.004) AS choferesConDeuda,
      (SELECT COUNT(*) FROM vehiculos WHERE activo = 1) AS vehiculosActivos,
      COALESCE((SELECT SUM(e.entregado) FROM entregas e WHERE e.fecha >= ?2 AND e.fecha <= ?1), 0)
        - COALESCE((SELECT SUM(m.monto) FROM movimientos m WHERE m.tipo = 'gasto' AND m.a_cargo_conductor = 0 AND m.fecha >= ?2 AND m.fecha <= ?1), 0) AS gananciaMes,
      COALESCE((SELECT SUM(m.monto) FROM movimientos m WHERE m.tipo = 'gasto' AND m.fecha >= ?2 AND m.fecha <= ?1), 0) AS gastosMes`,
    hoy,
    mes,
  );
  return r!;
}

/** HU-06: ranking del mes (`mes` = AAAA-MM-01). Incluye todos los vehículos, también los sin movimientos (RP-06). */
export async function gananciaDelMes(db: SQLiteDatabase, mes: string): Promise<FilaGanancia[]> {
  const fin = sumarDias(sumarMeses(mes, 1), -1);
  const vehiculos = await db.getAllAsync<{ id: number; placa: string; modelo: string; tipo: string }>('SELECT id, placa, modelo, tipo FROM vehiculos ORDER BY placa');
  const totales = await db.getAllAsync<{ vehiculo_id: number; entregas: number; gastos_dueno: number; gastos_chofer: number; dias: number }>(
    `SELECT v.id AS vehiculo_id,
      (SELECT SUM(e.entregado) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.vehiculo_id = v.id AND e.fecha >= ?1 AND e.fecha <= ?2) AS entregas,
      (SELECT COUNT(DISTINCT e.fecha) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.vehiculo_id = v.id AND e.libre = 0 AND e.fecha >= ?1 AND e.fecha <= ?2) AS dias,
      (SELECT SUM(m.monto) FROM movimientos m WHERE m.vehiculo_id = v.id AND m.tipo = 'gasto' AND m.a_cargo_conductor = 0 AND m.fecha >= ?1 AND m.fecha <= ?2) AS gastos_dueno,
      (SELECT SUM(m.monto) FROM movimientos m WHERE m.vehiculo_id = v.id AND m.tipo = 'gasto' AND m.a_cargo_conductor = 1 AND m.fecha >= ?1 AND m.fecha <= ?2) AS gastos_chofer
     FROM vehiculos v`,
    mes,
    fin,
  );
  return rankingGanancia(vehiculos, totales);
}

export type Dia = { fecha: string; pactado: number; entregado: number };

/** Pactado y entregado por día (los días sin entregas quedan en cero). */
export async function serieDias(db: SQLiteDatabase, hasta: string, dias: number): Promise<Dia[]> {
  const desde = sumarDias(hasta, -(dias - 1));
  const filas = await db.getAllAsync<Dia>(
    'SELECT fecha, SUM(CASE WHEN libre = 1 THEN 0 ELSE pactado END) AS pactado, SUM(entregado) AS entregado FROM entregas WHERE fecha >= ? AND fecha <= ? GROUP BY fecha',
    desde,
    hasta,
  );
  const porFecha = new Map(filas.map((f) => [f.fecha, f]));
  return Array.from({ length: dias }, (_, i) => {
    const fecha = sumarDias(desde, i);
    return porFecha.get(fecha) ?? { fecha, pactado: 0, entregado: 0 };
  });
}

export type Mes = { mes: string; entregas: number; gastos: number };

/** Entregas y gastos del dueño por mes, de los últimos `n` meses. */
export async function serieMeses(db: SQLiteDatabase, hoy: string, n = 6): Promise<Mes[]> {
  const inicio = sumarMeses(hoy, -(n - 1));
  const ent = await db.getAllAsync<{ m: string; t: number }>('SELECT substr(fecha, 1, 7) AS m, SUM(entregado) AS t FROM entregas WHERE fecha >= ? GROUP BY m', inicio);
  const gas = await db.getAllAsync<{ m: string; t: number }>("SELECT substr(fecha, 1, 7) AS m, SUM(monto) AS t FROM movimientos WHERE tipo = 'gasto' AND a_cargo_conductor = 0 AND fecha >= ? GROUP BY m", inicio);
  return Array.from({ length: n }, (_, i) => {
    const mes = sumarMeses(inicio, i);
    const clave = mes.slice(0, 7);
    return { mes, entregas: ent.find((x) => x.m === clave)?.t ?? 0, gastos: gas.find((x) => x.m === clave)?.t ?? 0 };
  });
}

export function gastosPorCategoria(db: SQLiteDatabase, desde: string, hasta: string): Promise<{ categoria: string; total: number }[]> {
  return db.getAllAsync("SELECT categoria, SUM(monto) AS total FROM movimientos WHERE tipo = 'gasto' AND fecha >= ? AND fecha <= ? GROUP BY categoria ORDER BY total DESC", desde, hasta);
}

/** Datos para generar los avisos (src/lib/avisos.ts). */
export async function datosAvisos(db: SQLiteDatabase, hoy: string, limiteDeuda: number, diasSinLiquidar: number): Promise<DatosAvisos> {
  const [pendientes, choferes, vehiculosSinChofer, vehiculos] = await Promise.all([
    db.getAllAsync<{ asignacion_id: number; chofer: string; placa: string }>(
      `SELECT a.id AS asignacion_id, c.nombre AS chofer, v.placa FROM asignaciones a JOIN conductores c ON c.id = a.conductor_id JOIN vehiculos v ON v.id = a.vehiculo_id
       WHERE ${VIGENTE_EN('a')} AND NOT EXISTS (SELECT 1 FROM entregas e WHERE e.asignacion_id = a.id AND e.fecha = ?) ORDER BY v.placa`,
      hoy,
      hoy,
      hoy,
    ),
    listarChoferes(db, hoy),
    db.getAllAsync<{ id: number; placa: string }>(`SELECT v.id, v.placa FROM vehiculos v WHERE v.activo = 1 AND NOT EXISTS (SELECT 1 FROM asignaciones a WHERE a.vehiculo_id = v.id AND ${VIGENTE_EN('a')})`, hoy, hoy),
    db.getAllAsync<{ id: number; placa: string; seguro_vence: string | null; revision_vence: string | null }>('SELECT id, placa, seguro_vence, revision_vence FROM vehiculos WHERE activo = 1'),
  ]);
  const vencimientos: DatosAvisos['vencimientos'] = [];
  for (const v of vehiculos) {
    if (v.seguro_vence) vencimientos.push({ id: v.id, placa: v.placa, que: 'seguro', fecha: v.seguro_vence });
    if (v.revision_vence) vencimientos.push({ id: v.id, placa: v.placa, que: 'revisión técnica', fecha: v.revision_vence });
  }
  return { hoy, pendientes, choferes: choferes.filter((c) => c.activo), vehiculosSinChofer, vencimientos, limiteDeuda, diasSinLiquidar };
}
