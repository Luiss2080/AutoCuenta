/**
 * Roles y permisos. El dueño administra todo; el encargado registra el día a día y liquida; el chofer solo
 * ve su propia cuenta.
 */
export type Rol = 'dueno' | 'encargado' | 'chofer';

export type Accion =
  | 'registrar'
  | 'liquidar'
  | 'flota'
  | 'borrar'
  | 'anular_liquidacion'
  | 'ver_ganancia'
  | 'ver_flota'
  | 'usuarios'
  | 'respaldo'
  | 'configurar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: ['registrar', 'liquidar', 'flota', 'borrar', 'anular_liquidacion', 'ver_ganancia', 'ver_flota', 'usuarios', 'respaldo', 'configurar'],
  encargado: ['registrar', 'liquidar', 'ver_flota'],
  chofer: [],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { dueno: 'Dueño de la flota', encargado: 'Encargado', chofer: 'Chofer' };

export const esRol = (valor: string): valor is Rol => valor === 'dueno' || valor === 'encargado' || valor === 'chofer';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
