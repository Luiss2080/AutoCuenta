/** Gastos del vehículo (HU-03): validación, quién lo asume y la regla RP-03. */
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { MENSAJES } from './flota';

export type GastoComparable = { id?: number; vehiculo_id: number; fecha: string; categoria: string; monto: number; comprobante?: string | null };

/** Comprobante normalizado (sin espacios y en mayúsculas) para comparar. */
export const normalizarComprobante = (t: string | null | undefined) => (t ?? '').trim().toUpperCase().replace(/\s+/g, '');

/**
 * RP-03: no se descuenta dos veces el mismo gasto. Con el mismo comprobante en el mismo vehículo se bloquea;
 * con la misma fecha, categoría y monto se avisa y se pide confirmar.
 */
export function revisarDuplicado(nuevo: GastoComparable, existentes: GastoComparable[]): { tipo: 'ninguno' } | { tipo: 'bloquear' | 'confirmar'; mensaje: string } {
  const comp = normalizarComprobante(nuevo.comprobante);
  const otros = existentes.filter((g) => g.id !== nuevo.id && g.vehiculo_id === nuevo.vehiculo_id);
  if (comp && otros.some((g) => normalizarComprobante(g.comprobante) === comp)) {
    return { tipo: 'bloquear', mensaje: `${MENSAJES.rp03} El comprobante ${comp} ya está registrado en este vehículo.` };
  }
  const igual = otros.find((g) => g.fecha === nuevo.fecha && g.categoria === nuevo.categoria && Math.abs(g.monto - nuevo.monto) < 0.005);
  if (igual) return { tipo: 'confirmar', mensaje: `Ya hay un gasto igual (${formatearMonto(igual.monto)}) el ${fechaCorta(igual.fecha)}. ${MENSAJES.rp03} ¿Es otro gasto distinto?` };
  return { tipo: 'ninguno' };
}

/** Un gasto ya incluido en una liquidación cerrada no se cambia ni se borra (RP-03 y RP-05). */
export function motivoNoEditarLiquidado(liquidacionId: number | null | undefined, que = 'Este registro'): string | null {
  if (!liquidacionId) return null;
  return `${que} ya está en una liquidación cerrada. ${MENSAJES.rp05} Anula esa liquidación si necesitas corregirlo.`;
}

export const QUIEN_ASUME = [
  { valor: 0, texto: 'Dueño', ayuda: 'Se descuenta de tu ganancia' },
  { valor: 1, texto: 'Chofer', ayuda: 'Se suma a la deuda del chofer' },
] as const;
