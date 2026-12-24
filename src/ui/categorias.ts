import type { Ionicons } from '@expo/vector-icons';

/** Categorías de gasto del vehículo (la imagen de cada una se toma de src/ui/imagenes.ts). */
export const CATEGORIAS = [
  { valor: 'combustible', texto: 'Combustible', icono: 'water' },
  { valor: 'mantenimiento', texto: 'Mantenimiento', icono: 'construct' },
  { valor: 'repuestos', texto: 'Repuestos', icono: 'cog' },
  { valor: 'llantas', texto: 'Llantas', icono: 'ellipse-outline' },
  { valor: 'lavado', texto: 'Lavado', icono: 'sparkles' },
  { valor: 'seguro', texto: 'Seguro', icono: 'shield-checkmark' },
  { valor: 'impuestos', texto: 'Impuestos y patente', icono: 'document-text' },
  { valor: 'multas', texto: 'Multas', icono: 'alert-circle' },
  { valor: 'parqueo', texto: 'Parqueo', icono: 'car' },
  { valor: 'otros', texto: 'Otros', icono: 'pricetag' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type Categoria = (typeof CATEGORIAS)[number]['valor'];

export const nombreCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.texto ?? 'Otros';
export const esCategoria = (valor: string): valor is Categoria => CATEGORIAS.some((c) => c.valor === valor);
