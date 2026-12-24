/** Entrega diaria (HU-02): cuánto se pacta según la modalidad y validación del formulario. */
import { leerMonto, redondear } from './format';
import type { Modalidad } from './flota';
import { MENSAJE_VACIO } from './validacion';

export type AsignacionPacto = { modalidad: Modalidad | string; cuota: number; porcentaje_conductor: number };

/**
 * Lo pactado del día. Cuota: monto fijo. Porcentaje: el dueño recibe lo producido menos la parte del chofer.
 * En porcentaje sin producido escrito, lo pactado es cero.
 */
export function pactadoDe(a: AsignacionPacto, producido: number | null): number {
  if (a.modalidad === 'porcentaje') return producido && producido > 0 ? redondear(producido * (1 - a.porcentaje_conductor / 100)) : 0;
  return redondear(a.cuota);
}

export type FormEntrega = { libre: boolean; entregado: string; producido: string };
export type ErroresEntrega = Partial<Record<'entregado' | 'producido', string>>;

/** Valida la entrega. Un día libre no pide montos (RP-02). Entregar cero es válido: todo queda como faltante. */
export function validarEntrega(f: FormEntrega, a: AsignacionPacto): { ok: true; entregado: number; producido: number | null; pactado: number } | { ok: false; errores: ErroresEntrega } {
  if (f.libre) return { ok: true, entregado: 0, producido: null, pactado: 0 };
  const errores: ErroresEntrega = {};
  let producido: number | null = null;
  if (a.modalidad === 'porcentaje') {
    if (!f.producido.trim()) errores.producido = MENSAJE_VACIO;
    else {
      const n = leerMonto(f.producido);
      if (!Number.isFinite(n) || n <= 0) errores.producido = 'Escribe lo producido del día, mayor a cero';
      else if (n > 100000) errores.producido = 'El monto no puede pasar de Bs 100.000';
      else producido = redondear(n);
    }
  }
  let entregado = 0;
  if (!f.entregado.trim()) errores.entregado = MENSAJE_VACIO;
  else {
    const n = leerMonto(f.entregado);
    if (!Number.isFinite(n) || n < 0) errores.entregado = 'Escribe un número, por ejemplo 150 o 0 si no entregó nada';
    else if (n > 100000) errores.entregado = 'El monto no puede pasar de Bs 100.000';
    else entregado = redondear(n);
  }
  if (Object.keys(errores).length) return { ok: false, errores };
  return { ok: true, entregado, producido, pactado: pactadoDe(a, producido) };
}
