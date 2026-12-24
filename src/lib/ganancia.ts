/** Ganancia por vehículo (HU-06): ganancia = entregas − gastos del dueño. RP-06: sin movimientos, cero. */
import { redondear } from './format';

export type VehiculoRanking = { id: number; placa: string; modelo: string; tipo: string };
export type FilaGanancia = VehiculoRanking & { entregas: number; gastosDueno: number; gastosChofer: number; ganancia: number; dias: number; porDia: number; puesto: number };

/** Junta los totales por vehículo y ordena de mayor a menor ganancia; los vehículos sin datos quedan en cero. */
export function rankingGanancia(
  vehiculos: VehiculoRanking[],
  totales: { vehiculo_id: number; entregas?: number | null; gastos_dueno?: number | null; gastos_chofer?: number | null; dias?: number | null }[],
): FilaGanancia[] {
  const porId = new Map(totales.map((t) => [t.vehiculo_id, t]));
  const filas = vehiculos.map((v) => {
    const t = porId.get(v.id);
    const entregas = redondear(t?.entregas ?? 0);
    const gastosDueno = redondear(t?.gastos_dueno ?? 0);
    const dias = t?.dias ?? 0;
    const ganancia = redondear(entregas - gastosDueno);
    return { ...v, entregas, gastosDueno, gastosChofer: redondear(t?.gastos_chofer ?? 0), ganancia, dias, porDia: dias ? redondear(ganancia / dias) : 0, puesto: 0 };
  });
  filas.sort((a, b) => b.ganancia - a.ganancia || a.placa.localeCompare(b.placa));
  return filas.map((f, i) => ({ ...f, puesto: i + 1 }));
}

export function totalesRanking(filas: FilaGanancia[]): { entregas: number; gastosDueno: number; ganancia: number } {
  return {
    entregas: redondear(filas.reduce((t, f) => t + f.entregas, 0)),
    gastosDueno: redondear(filas.reduce((t, f) => t + f.gastosDueno, 0)),
    ganancia: redondear(filas.reduce((t, f) => t + f.ganancia, 0)),
  };
}

/** Margen: qué parte de lo entregado queda como ganancia (null si no hubo entregas). */
export function margen(f: Pick<FilaGanancia, 'entregas' | 'ganancia'>): number | null {
  return f.entregas > 0 ? Math.round((f.ganancia / f.entregas) * 100) : null;
}
