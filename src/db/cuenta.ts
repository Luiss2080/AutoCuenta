import type { SQLiteDatabase } from 'expo-sqlite';

import { libroCuenta, resumenCuenta, type FilaLibro, type ResumenCuenta } from '../lib/cuenta';
import { redondear } from '../lib/format';
import { asignacionesDeChofer, type Asignacion } from './asignaciones';
import { obtenerChofer, type Chofer } from './choferes';
import { entregasDeChofer } from './entregas';
import { gastosDeChofer, saldosDeChofer } from './gastos';
import { listarLiquidaciones, type Liquidacion } from './liquidaciones';

export type CuentaChofer = {
  chofer: Chofer;
  /** Saldo total (RB-05): positivo debe, negativo saldo a favor. */
  saldo: number;
  /** Lo que no entró todavía en una liquidación. */
  pendiente: ResumenCuenta;
  /** Saldo que viene de liquidaciones cerradas (arrastre). */
  arrastre: number;
  libro: FilaLibro[];
  asignaciones: Asignacion[];
  liquidaciones: Liquidacion[];
};

/** Todo lo de la cuenta de un chofer: libro con saldo acumulado, lo pendiente de liquidar y su historial. */
export async function cuentaDeChofer(db: SQLiteDatabase, id: number): Promise<CuentaChofer | null> {
  const chofer = await obtenerChofer(db, id);
  if (!chofer) return null;
  const [entregas, gastos, saldos, asignaciones, liquidaciones] = await Promise.all([
    entregasDeChofer(db, id),
    gastosDeChofer(db, id),
    saldosDeChofer(db, id),
    asignacionesDeChofer(db, id),
    listarLiquidaciones(db, id),
  ]);
  const libro = libroCuenta(entregas, gastos, saldos);
  const saldo = libro[0]?.saldo ?? 0;
  const sinLiquidar = <T extends { liquidacion_id: number | null }>(l: T[]) => l.filter((x) => !x.liquidacion_id);
  const pendiente = resumenCuenta(sinLiquidar(entregas), sinLiquidar(gastos), sinLiquidar(saldos));
  return { chofer, saldo, pendiente, arrastre: redondear(saldo - pendiente.saldo), libro, asignaciones, liquidaciones };
}
