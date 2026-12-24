/** Vehículos, choferes y asignaciones (HU-01): tipos, turnos, validaciones y la regla RP-01. */
import { MENSAJE_VACIO } from './validacion';

export const MENSAJES = {
  guardado: 'Guardado correctamente.',
  errorGuardar: 'No se pudo guardar. Intenta de nuevo.',
  vacio: 'Todavía no hay registros.',
  confirmarBorrado: '¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.',
  rp01: 'Un vehículo no tiene dos choferes a la vez.',
  rp02: 'Un día libre se marca y no genera deuda.',
  rp03: 'No se descuenta dos veces el mismo gasto.',
  rp04: 'Un pago no supera la deuda.',
  rp05: 'Un período ya liquidado no se vuelve a sumar.',
  rp06: 'Un vehículo sin movimientos muestra cero.',
} as const;

/** Íconos de MaterialCommunityIcons (Ionicons no tiene moto ni micro). */
export const TIPOS_VEHICULO = [
  { valor: 'taxi', texto: 'Taxi', icono: 'taxi' },
  { valor: 'micro', texto: 'Micro', icono: 'bus-side' },
  { valor: 'moto', texto: 'Moto', icono: 'moped' },
  { valor: 'camioneta', texto: 'Camioneta', icono: 'car-pickup' },
] as const;
export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number]['valor'];
export const esTipoVehiculo = (v: string): v is TipoVehiculo => TIPOS_VEHICULO.some((t) => t.valor === v);
export const nombreTipo = (v: string) => TIPOS_VEHICULO.find((t) => t.valor === v)?.texto ?? 'Vehículo';

export const TURNOS = [
  { valor: 'completo', texto: 'Día completo', corto: 'Completo', icono: 'time' },
  { valor: 'dia', texto: 'Turno día', corto: 'Día', icono: 'sunny' },
  { valor: 'noche', texto: 'Turno noche', corto: 'Noche', icono: 'moon' },
] as const;
export type Turno = (typeof TURNOS)[number]['valor'];
export const esTurno = (v: string): v is Turno => TURNOS.some((t) => t.valor === v);
export const nombreTurno = (v: string) => TURNOS.find((t) => t.valor === v)?.texto ?? 'Día completo';

export type Modalidad = 'cuota' | 'porcentaje';

/** Asignación vigente o pasada, con lo mínimo que piden las reglas. */
export type AsignacionBase = { id: number; vehiculo_id: number; conductor_id: number; turno: string; desde: string; hasta: string | null };

/** Dos turnos chocan si son el mismo o si alguno es el día completo. */
export function chocanTurnos(a: string, b: string): boolean {
  return a === b || a === 'completo' || b === 'completo';
}

/** ¿Se pisan los rangos de fechas? `hasta` nulo = sigue vigente. */
export function seSolapanFechas(d1: string, h1: string | null, d2: string, h2: string | null): boolean {
  const fin1 = h1 ?? '9999-12-31';
  const fin2 = h2 ?? '9999-12-31';
  return d1 <= fin2 && d2 <= fin1;
}

/**
 * RP-01: un vehículo no tiene dos choferes a la vez (en el mismo turno). Tampoco un chofer maneja dos
 * vehículos en el mismo turno. Devuelve el mensaje del choque o null si se puede asignar.
 */
export function motivoChoqueAsignacion(nueva: Omit<AsignacionBase, 'id'> & { id?: number }, existentes: AsignacionBase[]): string | null {
  for (const a of existentes) {
    if (a.id === nueva.id || !seSolapanFechas(a.desde, a.hasta, nueva.desde, nueva.hasta) || !chocanTurnos(a.turno, nueva.turno)) continue;
    if (a.vehiculo_id === nueva.vehiculo_id && a.conductor_id !== nueva.conductor_id) return `${MENSAJES.rp01} Termina primero la asignación actual de ese turno.`;
    if (a.vehiculo_id === nueva.vehiculo_id && a.conductor_id === nueva.conductor_id) return 'Ese chofer ya maneja este vehículo en ese turno.';
    if (a.conductor_id === nueva.conductor_id) return 'Ese chofer ya maneja otro vehículo en ese turno. Termina esa asignación primero.';
  }
  return null;
}

/** Placa boliviana o similar: letras, números y guion, de 5 a 10 caracteres. Se guarda en mayúsculas. */
export function normalizarPlaca(texto: string): string {
  return texto.trim().toUpperCase().replace(/\s+/g, '');
}

export function validarPlaca(texto: string): string | null {
  const p = normalizarPlaca(texto);
  if (!p) return MENSAJE_VACIO;
  if (p.length < 5 || p.length > 10) return 'La placa debe tener entre 5 y 10 caracteres (ej.: 2345ABC)';
  if (!/^[A-Z0-9-]+$/.test(p)) return 'Usa solo letras, números o guion';
  return null;
}

export function validarAnio(texto: string, anioActual: number): { valor: number | null } | { error: string } {
  const t = texto.trim();
  if (!t) return { valor: null };
  if (!/^\d{4}$/.test(t)) return { error: 'Escribe el año con 4 cifras (ej.: 2018)' };
  const n = Number(t);
  if (n < 1970 || n > anioActual + 1) return { error: `El año debe estar entre 1970 y ${anioActual + 1}` };
  return { valor: n };
}

/** Porcentaje del chofer en la modalidad «porcentaje»: de 1 a 99. */
export function validarPorcentaje(texto: string): { valor: number } | { error: string } {
  const t = texto.trim().replace(',', '.');
  if (!t) return { error: MENSAJE_VACIO };
  const n = Number(t);
  if (!Number.isFinite(n) || n <= 0 || n >= 100) return { error: 'Escribe un porcentaje entre 1 y 99' };
  return { valor: Math.round(n * 100) / 100 };
}

/** Fecha opcional AAAA-MM-DD (vencimientos). */
export function validarFechaOpcional(texto: string): { valor: string | null } | { error: string } {
  const t = texto.trim();
  if (!t) return { valor: null };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return { error: 'Usa una fecha como 2027-03-31' };
  const f = new Date(`${t}T00:00:00Z`);
  if (Number.isNaN(f.getTime()) || !f.toISOString().startsWith(t)) return { error: 'Esa fecha no existe' };
  return { valor: t };
}
