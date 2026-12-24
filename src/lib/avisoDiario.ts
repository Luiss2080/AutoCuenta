import type { AvisoFlota } from './avisos';

/** Horas posibles para el aviso diario local. */
export const HORAS_AVISO = [8, 13, 20] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

/** Texto del aviso diario según lo pendiente (sin nombres: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<AvisoFlota, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const cuenta = (t: AvisoFlota['tipo']) => avisos.filter((a) => a.tipo === t).length;
  const pendientes = cuenta('entrega_pendiente');
  const deudas = cuenta('deuda_alta');
  const vencimientos = cuenta('vencimiento');
  const partes: string[] = [];
  if (pendientes) partes.push(`${pendientes} ${pendientes === 1 ? 'entrega pendiente' : 'entregas pendientes'}`);
  if (deudas) partes.push(`${deudas} ${deudas === 1 ? 'chofer con deuda alta' : 'choferes con deuda alta'}`);
  if (vencimientos) partes.push(`${vencimientos} ${vencimientos === 1 ? 'vencimiento cerca' : 'vencimientos cerca'}`);
  if (!partes.length) return { titulo: 'Tu flota está al día', cuerpo: 'Abre AutoCuenta para registrar las entregas y gastos de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para revisar hoy', cuerpo: `Tienes ${lista}. Toca para ver los avisos.` };
}

/** Lee la hora guardada; cualquier otro valor vuelve a las 20. */
export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 20;
}
