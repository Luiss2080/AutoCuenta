/** Liquidación del chofer (HU-05): períodos, regla RP-05, cálculo del comprobante y mensaje de WhatsApp. */
import { resumenCuenta, type EntregaDato, type GastoDato, type ResumenCuenta, type SaldoDato } from './cuenta';
import { fechaCorta, sumarDias } from './fechas';
import { formatearMonto, redondear } from './format';
import { chocanTurnos, MENSAJES, seSolapanFechas } from './flota';

export const PERIODOS = [
  { valor: 'hoy', texto: 'Hoy' },
  { valor: 'ayer', texto: 'Ayer' },
  { valor: 'semana', texto: 'Esta semana' },
  { valor: 'semana_pasada', texto: 'Semana pasada' },
  { valor: 'mes', texto: 'Este mes' },
  { valor: 'otro', texto: 'Otras fechas' },
] as const;
export type Periodo = (typeof PERIODOS)[number]['valor'];

/** Turnos que se pueden liquidar por separado; «todos» junta los dos. */
export const TURNOS_LIQUIDACION = [
  { valor: 'todos', texto: 'Todos los turnos' },
  { valor: 'dia', texto: 'Solo turno día' },
  { valor: 'noche', texto: 'Solo turno noche' },
] as const;

const lunesDe = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return sumarDias(iso, -((d + 6) % 7));
};

/** Rango de fechas de un período fijo (semana de lunes a domingo, cortada en hoy). */
export function rangoPeriodo(p: Exclude<Periodo, 'otro'>, hoy: string): { desde: string; hasta: string } {
  switch (p) {
    case 'hoy':
      return { desde: hoy, hasta: hoy };
    case 'ayer':
      return { desde: sumarDias(hoy, -1), hasta: sumarDias(hoy, -1) };
    case 'semana':
      return { desde: lunesDe(hoy), hasta: hoy };
    case 'semana_pasada': {
      const lunes = sumarDias(lunesDe(hoy), -7);
      return { desde: lunes, hasta: sumarDias(lunes, 6) };
    }
    case 'mes':
      return { desde: `${hoy.slice(0, 7)}-01`, hasta: hoy };
  }
}

export function validarRango(desde: string, hasta: string, hoy: string): string | null {
  if (desde > hasta) return 'La fecha «desde» no puede ser posterior a «hasta»';
  if (hasta > hoy) return 'No se puede liquidar días que todavía no pasaron';
  return null;
}

export type LiquidacionPrevia = { id: number; desde: string; hasta: string; turno: string; anulada: number };

/** RP-05: un período ya liquidado no se vuelve a sumar. Devuelve el motivo o null. */
export function motivoPeriodoLiquidado(nueva: { desde: string; hasta: string; turno: string }, previas: LiquidacionPrevia[]): string | null {
  const choque = previas.find((l) => !l.anulada && seSolapanFechas(l.desde, l.hasta, nueva.desde, nueva.hasta) && (nueva.turno === 'todos' || l.turno === 'todos' || chocanTurnos(l.turno, nueva.turno)));
  if (!choque) return null;
  const rango = choque.desde === choque.hasta ? `el ${fechaCorta(choque.desde)}` : `del ${fechaCorta(choque.desde)} al ${fechaCorta(choque.hasta)}`;
  return `${MENSAJES.rp05} Ya hay una liquidación ${rango}. Elige otras fechas o anula esa liquidación.`;
}

export type CalculoLiquidacion = ResumenCuenta & { saldoAnterior: number; saldoPeriodo: number; saldoFinal: number };

/** Liquidación del período: lo del período más el saldo que venía de antes (arrastre de saldo a favor o deuda). */
export function calcularLiquidacion(entregas: EntregaDato[], gastos: GastoDato[], saldos: SaldoDato[], saldoAnterior: number): CalculoLiquidacion {
  const r = resumenCuenta(entregas, gastos, saldos);
  return { ...r, saldoAnterior: redondear(saldoAnterior), saldoPeriodo: r.saldo, saldoFinal: redondear(saldoAnterior + r.saldo) };
}

/** «Debe Bs 30,00», «A favor Bs 10,00» o «Al día». */
export function textoSaldoFinal(saldo: number): string {
  if (saldo > 0) return `Debe ${formatearMonto(saldo)}`;
  if (saldo < 0) return `A favor ${formatearMonto(-saldo)}`;
  return 'Al día';
}

/** Mensaje para mandar por WhatsApp al chofer (sin emojis). */
export function mensajeLiquidacion(d: { flota: string; chofer: string; desde: string; hasta: string; calculo: CalculoLiquidacion }): string {
  const c = d.calculo;
  const rango = d.desde === d.hasta ? `del ${fechaCorta(d.desde)}` : `del ${fechaCorta(d.desde)} al ${fechaCorta(d.hasta)}`;
  const lineas = [
    `Hola ${d.chofer}, te envío la liquidación ${rango} de ${d.flota}.`,
    `Pactado: ${formatearMonto(c.pactado)}`,
    `Entregado: ${formatearMonto(c.entregado)}`,
    c.faltante ? `Faltante: ${formatearMonto(c.faltante)}` : null,
    c.sobrante ? `Sobrante: ${formatearMonto(c.sobrante)}` : null,
    c.diasLibres ? `Días libres: ${c.diasLibres}` : null,
    c.descuentos ? `Gastos a tu cargo: ${formatearMonto(c.descuentos)}` : null,
    c.adelantos ? `Adelantos: ${formatearMonto(c.adelantos)}` : null,
    c.deudas ? `Otras deudas: ${formatearMonto(c.deudas)}` : null,
    c.pagos ? `Pagos: ${formatearMonto(c.pagos)}` : null,
    c.saldoAnterior ? `Saldo anterior: ${textoSaldoFinal(c.saldoAnterior)}` : null,
    `Saldo final: ${textoSaldoFinal(c.saldoFinal)}`,
  ];
  return lineas.filter(Boolean).join('\n');
}
