import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { guardarPreferencia, leerPreferencias } from '../db/cuentas';
import { leerHoraAviso, type HoraAviso } from '../lib/avisoDiario';
import { EscalaTexto } from './escala';
import { aplicarTema, ESCALA_TEXTO, TAMANOS_TEXTO, TEMAS, type TamanoTexto, type Tema } from './tema';

/** Preferencias del teléfono: se guardan en la base de cuentas y valen para cualquier flota. */
export type Preferencias = {
  /** Ya vio la bienvenida de 3 pasos. */
  bienvenida: boolean;
  /** Reduce las animaciones aunque el sistema no lo pida. */
  reducirMovimiento: boolean;
  /** Oculta los montos del inicio hasta tocar el ojo. */
  ocultarMontos: boolean;
  /** Deuda del chofer desde la que se avisa (Bs). */
  limiteDeuda: 100 | 200 | 500;
  /** Días sin liquidar desde los que se avisa. */
  diasSinLiquidar: 7 | 15 | 30;
  /** Avisar de entregas del día que faltan registrar. */
  avisarPendientes: boolean;
  /** Avisar de seguros y revisiones por vencer. */
  avisarVencimientos: boolean;
  /** Aviso local una vez al día con lo pendiente (solo en el teléfono). */
  avisoDiario: boolean;
  /** Hora del aviso diario. */
  horaAviso: HoraAviso;
  /** Claro, Oscuro o el que use el sistema. */
  tema: Tema;
  /** Tamaño de la letra en toda la app. */
  tamanoTexto: TamanoTexto;
};

export const PREFERENCIAS_INICIALES: Preferencias = {
  bienvenida: false,
  reducirMovimiento: false,
  ocultarMontos: false,
  limiteDeuda: 200,
  diasSinLiquidar: 7,
  avisarPendientes: true,
  avisarVencimientos: true,
  avisoDiario: false,
  horaAviso: 20,
  tema: 'sistema',
  tamanoTexto: 'normal',
};

/** Convierte los textos guardados en preferencias con tipo; lo desconocido queda con su valor inicial. */
export function leerTextos(textos: Record<string, string>): Preferencias {
  const si = (c: keyof Preferencias, inicial: boolean) => (c in textos ? textos[c] === '1' : inicial);
  const limite = Number(textos.limiteDeuda);
  const dias = Number(textos.diasSinLiquidar);
  return {
    bienvenida: si('bienvenida', false),
    reducirMovimiento: si('reducirMovimiento', false),
    ocultarMontos: si('ocultarMontos', false),
    limiteDeuda: limite === 100 || limite === 500 ? limite : 200,
    diasSinLiquidar: dias === 15 || dias === 30 ? dias : 7,
    avisarPendientes: si('avisarPendientes', true),
    avisarVencimientos: si('avisarVencimientos', true),
    avisoDiario: si('avisoDiario', false),
    horaAviso: leerHoraAviso(textos.horaAviso),
    tema: (TEMAS as readonly string[]).includes(textos.tema) ? (textos.tema as Tema) : 'sistema',
    tamanoTexto: (TAMANOS_TEXTO as readonly string[]).includes(textos.tamanoTexto) ? (textos.tamanoTexto as TamanoTexto) : 'normal',
  };
}

type Api = Preferencias & { listas: boolean; cambiar: <K extends keyof Preferencias>(clave: K, valor: Preferencias[K]) => void };

const Contexto = createContext<Api>({ ...PREFERENCIAS_INICIALES, listas: false, cambiar: () => undefined });

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [prefs, setPrefs] = useState<Preferencias>(PREFERENCIAS_INICIALES);
  const [listas, setListas] = useState(false);

  useEffect(() => {
    leerPreferencias(db)
      .then((t) => setPrefs(leerTextos(t)))
      .catch(() => undefined)
      .finally(() => setListas(true));
  }, [db]);

  const cambiar = useCallback<Api['cambiar']>(
    (clave, valor) => {
      setPrefs((p) => ({ ...p, [clave]: valor }));
      void guardarPreferencia(db, clave, typeof valor === 'boolean' ? (valor ? '1' : '0') : String(valor)).catch(() => undefined);
    },
    [db],
  );

  // El tema se aplica apenas se lee (y cada vez que cambia); en «Sistema» sigue al teléfono.
  useEffect(() => aplicarTema(prefs.tema), [prefs.tema]);

  const api = useMemo(() => ({ ...prefs, listas, cambiar }), [prefs, listas, cambiar]);
  return (
    <Contexto.Provider value={api}>
      <EscalaTexto.Provider value={ESCALA_TEXTO[prefs.tamanoTexto]}>{children}</EscalaTexto.Provider>
    </Contexto.Provider>
  );
}

export function usePreferencias(): Api {
  return useContext(Contexto);
}
