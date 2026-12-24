/**
 * Paletas clara y oscura. Los colores de superficie y texto también están en `global.css` como
 * variables (`--fondo`, `--tinta`…), que Tailwind usa en `bg-fondo`, `text-tinta`, etc.: así las
 * clases cambian solas con el tema. Esta copia en JS es para lo que no admite clases (íconos,
 * SVG, interruptores) y una prueba comprueba que ambas copias coinciden.
 */
import { useColorScheme } from 'nativewind';

import { colores } from '../theme';

export type Paleta = {
  fondo: string;
  superficie: string;
  tinta: string;
  gris: string;
  linea: string;
  marcaSuave: string;
  /** Texto e íconos de marca sobre fondo claro u oscuro. */
  acento: string;
  exitoSuave: string;
  deudaSuave: string;
  peligroSuave: string;
  avisoSuave: string;
  /** Colores de estado que se leen bien sobre la superficie. */
  deuda: string;
  exito: string;
  peligro: string;
  aviso: string;
  /** Pista apagada de interruptores y barras. */
  pista: string;
};

export const PALETAS: Record<'claro' | 'oscuro', Paleta> = {
  claro: {
    fondo: '#F5F5F4',
    superficie: '#FFFFFF',
    tinta: '#1C1917',
    gris: '#78716C',
    linea: '#E7E5E4',
    marcaSuave: '#FEF9C3',
    acento: '#A16207',
    exitoSuave: '#DCFCE7',
    deudaSuave: '#FFEDD5',
    peligroSuave: '#FEE2E2',
    avisoSuave: '#FEF3C7',
    deuda: colores.deuda,
    exito: colores.exito,
    peligro: colores.peligro,
    aviso: colores.aviso,
    pista: '#D6D3D1',
  },
  oscuro: {
    fondo: '#12100E',
    superficie: '#1F1B18',
    tinta: '#F5F5F4',
    gris: '#A8A29E',
    linea: '#3A3430',
    marcaSuave: '#3D2E08',
    acento: '#FDE047',
    exitoSuave: '#0F3A24',
    deudaSuave: '#43260F',
    peligroSuave: '#4A1A1A',
    avisoSuave: '#422F0A',
    deuda: '#FB923C',
    exito: '#4ADE80',
    peligro: '#F87171',
    aviso: '#FBBF24',
    pista: '#44403C',
  },
};

/** Variables CSS de `global.css` y la clave de la paleta de la que salen. */
export const VARIABLES: Record<string, keyof Paleta> = {
  '--fondo': 'fondo',
  '--superficie': 'superficie',
  '--tinta': 'tinta',
  '--gris': 'gris',
  '--linea': 'linea',
  '--marca-suave': 'marcaSuave',
  '--acento': 'acento',
  '--exito-suave': 'exitoSuave',
  '--deuda-suave': 'deudaSuave',
  '--peligro-suave': 'peligroSuave',
  '--aviso-suave': 'avisoSuave',
};

/** «#12100E» → «18 16 14», el formato de las variables CSS. */
export function rgbDe(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

const ACTIVAS = { claro: { ...PALETAS.claro, oscuro: false }, oscuro: { ...PALETAS.oscuro, oscuro: true } } as const;

/** La paleta del tema activo (claro u oscuro); el objeto es estable mientras no cambie el tema. */
export function usePaleta(): Paleta & { oscuro: boolean } {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? ACTIVAS.oscuro : ACTIVAS.claro;
}
