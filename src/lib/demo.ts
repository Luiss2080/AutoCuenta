/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  flota: string;
  /** Ficha del chofer en la flota (solo rol chofer). */
  conductor_id?: number;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'flota123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'marco', clave: CLAVE_DEMO, nombre: 'Marco Antelo', rol: 'dueno', flota: 'demo', etiqueta: 'Marco', detalle: 'Dueño', icono: 'car-sport' },
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Vaca', rol: 'encargado', flota: 'demo', etiqueta: 'Lucía', detalle: 'Encargada', icono: 'clipboard' },
  { usuario: 'juan', clave: CLAVE_DEMO, nombre: 'Juan Pérez', rol: 'chofer', flota: 'demo', conductor_id: 1, etiqueta: 'Juan', detalle: 'Chofer', icono: 'person' },
  { usuario: 'carla', clave: CLAVE_DEMO, nombre: 'Carla Rivero', rol: 'dueno', flota: 'vacia', etiqueta: 'Carla', detalle: 'Flota vacía', icono: 'sparkles' },
];

/** Nombre de cada flota de demostración. */
export const FLOTAS_DEMO: Record<string, string> = { demo: 'Flota Antelo', vacia: 'Moto Envíos Rivero' };

export type VehiculoDemo = { placa: string; modelo: string; anio: number; tipo: string; color: string; cuota: number; seguroEn?: number; revisionEn?: number; favorito?: boolean };
export type ChoferDemo = { nombre: string; telefono: string | null; documento: string; activo?: boolean };
/** Asignación de demostración: índices de vehículo y chofer, días desde que empezó y (opcional) hace cuánto terminó. */
export type AsignacionDemo = { v: number; c: number; turno: string; modalidad: 'cuota' | 'porcentaje'; cuota: number; porcentaje?: number; desde: number; hasta?: number; cumple: number };

export const VEHICULOS_DEMO: VehiculoDemo[] = [
  { placa: '2345KTR', modelo: 'Sedán 1.5', anio: 2018, tipo: 'taxi', color: 'Amarillo', cuota: 180, seguroEn: 12, revisionEn: 140, favorito: true },
  { placa: '4120LBN', modelo: 'Vagoneta 1.3', anio: 2016, tipo: 'taxi', color: 'Blanco', cuota: 130, seguroEn: 200, revisionEn: 60 },
  { placa: '1876PHD', modelo: 'Micro 25 pasajeros', anio: 2012, tipo: 'micro', color: 'Blanco y azul', cuota: 0, seguroEn: 90, revisionEn: -3, favorito: true },
  { placa: '3398MTZ', modelo: 'Moto 150 cc', anio: 2021, tipo: 'moto', color: 'Rojo', cuota: 70, seguroEn: 300, revisionEn: 250 },
  { placa: '5501GRT', modelo: 'Camioneta de carga', anio: 2015, tipo: 'camioneta', color: 'Gris', cuota: 200, seguroEn: 25, revisionEn: 180 },
];

export const CHOFERES_DEMO: ChoferDemo[] = [
  { nombre: 'Juan Pérez', telefono: '59171234567', documento: '6543210 SC' },
  { nombre: 'Wilmer Choque', telefono: '59172345678', documento: '7123456 SC' },
  { nombre: 'Ariel Justiniano', telefono: '59160012345', documento: '8456123 SC' },
  { nombre: 'Freddy Mamani', telefono: null, documento: '5321987 LP' },
  { nombre: 'Luis Quispe', telefono: '59176543210', documento: '9012345 SC' },
  { nombre: 'Ronald Vargas', telefono: '59170011223', documento: '4567890 CB', activo: false },
];

/** `cumple`: probabilidad de entregar completo ese día. */
export const ASIGNACIONES_DEMO: AsignacionDemo[] = [
  { v: 0, c: 0, turno: 'completo', modalidad: 'cuota', cuota: 180, desde: 70, cumple: 0.7 },
  { v: 1, c: 1, turno: 'dia', modalidad: 'cuota', cuota: 130, desde: 60, cumple: 0.85 },
  { v: 1, c: 2, turno: 'noche', modalidad: 'cuota', cuota: 110, desde: 45, cumple: 0.6 },
  { v: 2, c: 3, turno: 'completo', modalidad: 'porcentaje', cuota: 0, porcentaje: 40, desde: 70, cumple: 0.9 },
  { v: 3, c: 4, turno: 'completo', modalidad: 'cuota', cuota: 70, desde: 50, cumple: 0.8 },
  { v: 4, c: 5, turno: 'completo', modalidad: 'cuota', cuota: 200, desde: 80, hasta: 20, cumple: 0.75 },
];

/** Categorías de gasto de demostración: [categoría, monto base, a cargo del chofer, cada cuántos días]. */
export const GASTOS_DEMO: [string, number, boolean, number][] = [
  ['combustible', 85, false, 4],
  ['lavado', 25, true, 9],
  ['mantenimiento', 320, false, 30],
  ['llantas', 450, false, 55],
  ['multas', 100, true, 33],
  ['parqueo', 15, false, 11],
  ['repuestos', 180, false, 26],
];

/** Generador pseudoaleatorio fijo: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}
