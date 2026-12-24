/** Historial de todo lo registrado (entregas, gastos, adelantos, pagos y liquidaciones), con filtros. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { patron } from './sql';

export type TipoEvento = 'entrega' | 'libre' | 'gasto' | 'adelanto' | 'deuda' | 'pago' | 'liquidacion';
export type FiltroEvento = 'todos' | 'entregas' | 'gastos' | 'cuenta' | 'liquidaciones';

export type Evento = {
  clave: string;
  tipo: TipoEvento;
  fecha: string;
  /** Chofer o vehículo principal. */
  titulo: string;
  detalle: string;
  monto: number;
  /** Diferencia con lo pactado (solo entregas). */
  diferencia: number | null;
  chofer_id: number | null;
  vehiculo_id: number | null;
  anulada: number;
};

const PARTES: Record<Exclude<FiltroEvento, 'todos'>, string> = {
  entregas: `SELECT 'e' || e.id AS clave, CASE WHEN e.libre = 1 THEN 'libre' ELSE 'entrega' END AS tipo, e.fecha, c.nombre AS titulo, v.placa || ' · ' || a.turno AS detalle,
    e.entregado AS monto, CASE WHEN e.libre = 1 THEN NULL ELSE e.entregado - e.pactado END AS diferencia, c.id AS chofer_id, v.id AS vehiculo_id, 0 AS anulada, e.id AS orden
    FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id JOIN conductores c ON c.id = a.conductor_id JOIN vehiculos v ON v.id = a.vehiculo_id`,
  gastos: `SELECT 'g' || m.id AS clave, 'gasto' AS tipo, m.fecha, v.placa AS titulo, m.categoria || CASE WHEN m.a_cargo_conductor = 1 THEN ' · a cargo de ' || COALESCE(c.nombre, 'chofer') ELSE ' · a cargo del dueño' END AS detalle,
    m.monto, NULL AS diferencia, m.conductor_id AS chofer_id, v.id AS vehiculo_id, 0 AS anulada, m.id AS orden
    FROM movimientos m JOIN vehiculos v ON v.id = m.vehiculo_id LEFT JOIN conductores c ON c.id = m.conductor_id WHERE m.tipo = 'gasto'`,
  cuenta: `SELECT 's' || s.id AS clave, s.tipo, s.fecha, c.nombre AS titulo, COALESCE(s.nota, '') AS detalle, s.monto, NULL AS diferencia, c.id AS chofer_id, NULL AS vehiculo_id, 0 AS anulada, s.id AS orden
    FROM saldos s JOIN conductores c ON c.id = s.conductor_id`,
  liquidaciones: `SELECT 'l' || l.id AS clave, 'liquidacion' AS tipo, l.hasta AS fecha, c.nombre AS titulo, l.desde || ' al ' || l.hasta AS detalle, l.saldo_final AS monto, NULL AS diferencia,
    c.id AS chofer_id, NULL AS vehiculo_id, l.anulada, l.id AS orden FROM liquidaciones l JOIN conductores c ON c.id = l.conductor_id`,
};

/**
 * Página del historial, del más nuevo al más viejo. Con `choferId` solo lo de ese chofer (rol chofer);
 * los gastos a cargo del dueño no se le muestran.
 */
export async function listarEventos(db: SQLiteDatabase, o: { filtro: FiltroEvento; texto?: string; choferId?: number | null; limite: number; desplazamiento?: number }): Promise<Evento[]> {
  const claves = o.filtro === 'todos' ? (Object.keys(PARTES) as (keyof typeof PARTES)[]) : [o.filtro];
  const union = claves.map((k) => PARTES[k]).join(' UNION ALL ');
  const donde: string[] = [];
  const args: (string | number)[] = [];
  if (o.choferId) {
    donde.push("chofer_id = ? AND NOT (tipo = 'gasto' AND detalle LIKE '% · a cargo del dueño')");
    args.push(o.choferId);
  }
  if (o.texto?.trim()) {
    const p = patron(o.texto);
    donde.push("(titulo LIKE ? ESCAPE '\\' OR detalle LIKE ? ESCAPE '\\')");
    args.push(p, p);
  }
  args.push(o.limite, o.desplazamiento ?? 0);
  return db.getAllAsync<Evento>(`SELECT * FROM (${union}) ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY fecha DESC, orden DESC LIMIT ? OFFSET ?`, ...args);
}

/** Agrupa eventos por fecha conservando el orden. */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[]): { fecha: string; items: T[] }[] {
  const grupos: { fecha: string; items: T[] }[] = [];
  for (const e of lista) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.fecha === e.fecha) ultimo.items.push(e);
    else grupos.push({ fecha: e.fecha, items: [e] });
  }
  return grupos;
}
