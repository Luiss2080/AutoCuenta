/** Validaciones de formularios con los mensajes estándar del SPEC (sección 12). */
import { leerMonto, redondear } from './format';

export const MENSAJE_VACIO = 'Completa este campo';

export function validarNombre(texto: string, { minimo = 2, maximo = 60 }: { minimo?: number; maximo?: number } = {}): string | null {
  const t = texto.trim();
  if (!t) return MENSAJE_VACIO;
  if (t.length < minimo) return `Usa al menos ${minimo} caracteres`;
  if (t.length > maximo) return `Usa como máximo ${maximo} caracteres`;
  return null;
}

/** Monto obligatorio mayor a cero (RB-02). */
export function validarMonto(texto: string, { maximo = 100000 }: { maximo?: number } = {}): { valor: number } | { error: string } {
  if (!texto.trim()) return { error: MENSAJE_VACIO };
  const n = leerMonto(texto);
  if (!Number.isFinite(n)) return { error: 'Escribe un número, por ejemplo 25,50' };
  if (n <= 0) return { error: 'El monto tiene que ser mayor a cero' };
  if (n > maximo) return { error: `El monto no puede pasar de Bs ${maximo.toLocaleString('es-BO')}` };
  return { valor: redondear(n) };
}
