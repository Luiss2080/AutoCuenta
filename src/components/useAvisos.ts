import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useSesion } from '../auth';
import { avisosLeidos } from '../db/extras';
import { datosAvisos } from '../db/reportes';
import { generarAvisos, type AvisoFlota } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = AvisoFlota & { leido: boolean };

/** Avisos de la flota con su estado de leído, según las preferencias del teléfono. El chofer no tiene avisos. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const ve = puede('ver_flota');
  const { limiteDeuda, diasSinLiquidar, avisarPendientes, avisarVencimientos } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    if (!ve) {
      setAvisos([]);
      return [];
    }
    const [datos, leidos] = await Promise.all([datosAvisos(db, hoyISO(), limiteDeuda, diasSinLiquidar), avisosLeidos(db)]);
    const lista = generarAvisos(datos)
      .filter((a) => (avisarPendientes || a.tipo !== 'entrega_pendiente') && (avisarVencimientos || a.tipo !== 'vencimiento'))
      .map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(lista);
    return lista;
  }, [db, ve, limiteDeuda, diasSinLiquidar, avisarPendientes, avisarVencimientos]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
