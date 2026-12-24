/**
 * Cuenta del chofer (HU-02, HU-04). Todo se calcula desde los movimientos (RB-05): nada se escribe a mano.
 * Saldo positivo = el chofer debe; negativo = tiene saldo a favor (se arrastra a la siguiente liquidación).
 */
import { formatearMonto, redondear } from './format';
import { MENSAJES } from './flota';

export type EntregaDato = { id: number; fecha: string; pactado: number; entregado: number; libre: number | boolean; liquidacion_id?: number | null };
export type GastoDato = { id: number; fecha: string; monto: number; liquidacion_id?: number | null };
export type TipoSaldo = 'adelanto' | 'deuda' | 'pago';
export type SaldoDato = { id: number; fecha: string; tipo: TipoSaldo | string; monto: number; liquidacion_id?: number | null };

export const TIPOS_SALDO: { valor: TipoSaldo; texto: string; ayuda: string; icono: 'cash-outline' | 'document-text-outline' | 'checkmark-done-outline' }[] = [
  { valor: 'adelanto', texto: 'Adelanto', ayuda: 'Dinero que le das al chofer; suma a lo que debe', icono: 'cash-outline' },
  { valor: 'deuda', texto: 'Otra deuda', ayuda: 'Un daño, una multa u otro cargo; suma a lo que debe', icono: 'document-text-outline' },
  { valor: 'pago', texto: 'Pago', ayuda: 'El chofer paga lo que debe; resta de su deuda', icono: 'checkmark-done-outline' },
];
export const nombreTipoSaldo = (t: string) => TIPOS_SALDO.find((x) => x.valor === t)?.texto ?? 'Movimiento';

/** Diferencia de una entrega con lo pactado. RP-02: el día libre no genera faltante ni sobrante. */
export function diferenciaEntrega(e: Pick<EntregaDato, 'pactado' | 'entregado' | 'libre'>): number {
  if (e.libre) return 0;
  return redondear(e.entregado - e.pactado);
}

export type EstadoEntrega = 'libre' | 'completa' | 'faltante' | 'sobrante';

export function estadoEntrega(e: Pick<EntregaDato, 'pactado' | 'entregado' | 'libre'>): EstadoEntrega {
  if (e.libre) return 'libre';
  const d = diferenciaEntrega(e);
  return d < 0 ? 'faltante' : d > 0 ? 'sobrante' : 'completa';
}

export type ResumenCuenta = {
  pactado: number;
  entregado: number;
  faltante: number;
  sobrante: number;
  diasLibres: number;
  diasTrabajados: number;
  /** Gastos a cargo del chofer. */
  descuentos: number;
  adelantos: number;
  deudas: number;
  pagos: number;
  /** Lo que debe (positivo) o su saldo a favor (negativo). */
  saldo: number;
};

/** Suma entregas, gastos a cargo del chofer, adelantos, deudas y pagos. */
export function resumenCuenta(entregas: EntregaDato[], gastosChofer: GastoDato[], saldos: SaldoDato[]): ResumenCuenta {
  let pactado = 0;
  let entregado = 0;
  let faltante = 0;
  let sobrante = 0;
  let diasLibres = 0;
  for (const e of entregas) {
    if (e.libre) {
      diasLibres++;
      continue;
    }
    pactado += e.pactado;
    entregado += e.entregado;
    const d = diferenciaEntrega(e);
    if (d < 0) faltante -= d;
    else sobrante += d;
  }
  const suma = (tipo: string) => saldos.filter((s) => s.tipo === tipo).reduce((t, s) => t + s.monto, 0);
  const descuentos = gastosChofer.reduce((t, g) => t + g.monto, 0);
  const adelantos = suma('adelanto');
  const deudas = suma('deuda');
  const pagos = suma('pago');
  const saldo = faltante + descuentos + adelantos + deudas - sobrante - pagos;
  return {
    pactado: redondear(pactado),
    entregado: redondear(entregado),
    faltante: redondear(faltante),
    sobrante: redondear(sobrante),
    diasLibres,
    diasTrabajados: entregas.length - diasLibres,
    descuentos: redondear(descuentos),
    adelantos: redondear(adelantos),
    deudas: redondear(deudas),
    pagos: redondear(pagos),
    saldo: redondear(saldo),
  };
}

/** RP-04: un pago no supera la deuda. Devuelve el motivo o null si se puede registrar. */
export function validarPago(monto: number, deuda: number): string | null {
  if (deuda <= 0) return 'Este chofer no tiene deuda pendiente: no hay nada que pagar.';
  if (redondear(monto) > redondear(deuda)) return `${MENSAJES.rp04} Lo máximo que puede pagar hoy es Bs ${deuda.toFixed(2).replace('.', ',')}.`;
  return null;
}

/** Texto corto del saldo para la ficha. */
export function textoSaldo(saldo: number): { texto: string; tono: 'deuda' | 'favor' | 'aldia' } {
  if (saldo > 0) return { texto: 'Debe', tono: 'deuda' };
  if (saldo < 0) return { texto: 'Saldo a favor', tono: 'favor' };
  return { texto: 'Al día', tono: 'aldia' };
}

export type FilaLibro = { clave: string; fecha: string; titulo: string; detalle: string; cargo: number; abono: number; saldo: number; liquidado: boolean };

/**
 * Libro de la cuenta: cada movimiento con su cargo (suma a la deuda) o abono (resta) y el saldo acumulado,
 * del más nuevo al más viejo.
 */
export function libroCuenta(entregas: (EntregaDato & { placa?: string })[], gastos: (GastoDato & { categoria?: string })[], saldos: (SaldoDato & { nota?: string | null })[]): FilaLibro[] {
  const filas: Omit<FilaLibro, 'saldo'>[] = [];
  for (const e of entregas) {
    const d = diferenciaEntrega(e);
    const est = estadoEntrega(e);
    const titulo = est === 'libre' ? 'Día libre' : est === 'faltante' ? 'Entrega con faltante' : est === 'sobrante' ? 'Entrega con sobrante' : 'Entrega completa';
    filas.push({ clave: `e${e.id}`, fecha: e.fecha, titulo, detalle: e.placa ?? '', cargo: d < 0 ? -d : 0, abono: d > 0 ? d : 0, liquidado: !!e.liquidacion_id });
  }
  for (const g of gastos) filas.push({ clave: `g${g.id}`, fecha: g.fecha, titulo: 'Gasto a su cargo', detalle: g.categoria ?? '', cargo: g.monto, abono: 0, liquidado: !!g.liquidacion_id });
  for (const s of saldos) {
    const esPago = s.tipo === 'pago';
    filas.push({ clave: `s${s.id}`, fecha: s.fecha, titulo: nombreTipoSaldo(s.tipo), detalle: s.nota ?? '', cargo: esPago ? 0 : s.monto, abono: esPago ? s.monto : 0, liquidado: !!s.liquidacion_id });
  }
  filas.sort((a, b) => (a.fecha === b.fecha ? a.clave.localeCompare(b.clave) : a.fecha < b.fecha ? -1 : 1));
  let saldo = 0;
  const conSaldo = filas.map((f) => {
    saldo = redondear(saldo + f.cargo - f.abono);
    return { ...f, saldo };
  });
  return conSaldo.reverse();
}

/** Mensaje de WhatsApp con el saldo del chofer (sin emojis). */
export function mensajeSaldo(d: { flota: string; chofer: string; saldo: number; pendiente: ResumenCuenta }): string {
  const p = d.pendiente;
  const lineas = [
    `Hola ${d.chofer}, te escribo de ${d.flota} con el estado de tu cuenta.`,
    p.diasTrabajados ? `Días sin liquidar: ${p.diasTrabajados}` : null,
    p.faltante ? `Faltantes: ${formatearMonto(p.faltante)}` : null,
    p.adelantos ? `Adelantos: ${formatearMonto(p.adelantos)}` : null,
    d.saldo > 0 ? `Debes en total: ${formatearMonto(d.saldo)}` : d.saldo < 0 ? `Tienes a favor: ${formatearMonto(-d.saldo)}` : 'Estás al día.',
  ];
  return lineas.filter(Boolean).join('\n');
}
