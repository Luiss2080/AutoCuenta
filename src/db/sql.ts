/** Fragmentos SQL compartidos: los saldos siempre se calculan desde los movimientos (RB-05). */

/** Asignación vigente en la fecha `?` (parámetro). */
export const VIGENTE_EN = (a: string) => `${a}.desde <= ? AND (${a}.hasta IS NULL OR ${a}.hasta >= ?)`;

/**
 * Saldo del chofer `c.id`: faltantes + gastos a su cargo + adelantos + otras deudas − sobrantes − pagos.
 * Positivo = debe; negativo = saldo a favor.
 */
export const SALDO_CHOFER = (c = 'c') => `(
  COALESCE((SELECT SUM(CASE WHEN e.libre = 1 THEN 0 ELSE e.pactado - e.entregado END) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.conductor_id = ${c}.id), 0)
  + COALESCE((SELECT SUM(m.monto) FROM movimientos m WHERE m.tipo = 'gasto' AND m.a_cargo_conductor = 1 AND m.conductor_id = ${c}.id), 0)
  + COALESCE((SELECT SUM(CASE WHEN s.tipo = 'pago' THEN -s.monto ELSE s.monto END) FROM saldos s WHERE s.conductor_id = ${c}.id), 0)
)`;

/** Lo mismo, pero solo con lo anterior a la fecha `?` (saldo anterior de una liquidación). */
export const SALDO_CHOFER_ANTES = `(
  COALESCE((SELECT SUM(CASE WHEN e.libre = 1 THEN 0 ELSE e.pactado - e.entregado END) FROM entregas e JOIN asignaciones a ON a.id = e.asignacion_id WHERE a.conductor_id = ?1 AND e.fecha < ?2), 0)
  + COALESCE((SELECT SUM(m.monto) FROM movimientos m WHERE m.tipo = 'gasto' AND m.a_cargo_conductor = 1 AND m.conductor_id = ?1 AND m.fecha < ?2), 0)
  + COALESCE((SELECT SUM(CASE WHEN s.tipo = 'pago' THEN -s.monto ELSE s.monto END) FROM saldos s WHERE s.conductor_id = ?1 AND s.fecha < ?2), 0)
)`;

/** «LIKE» con comodines escapados para búsquedas del usuario. */
export const patron = (texto: string) => `%${texto.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
