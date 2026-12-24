/** Inicio del chofer: solo su cuenta (saldo, lo pendiente de liquidar, su vehículo y sus liquidaciones). */
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../auth';
import { cuentaDeChofer, type CuentaChofer } from '../../db/cuenta';
import { nombreTurno } from '../../lib/flota';
import { fechaCorta } from '../../lib/fechas';
import { formatearMonto, hoyISO } from '../../lib/format';
import { textoSaldoFinal } from '../../lib/liquidacion';
import { useDiseno } from '../../ui/diseno';
import { imagenes, imagenTipo } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { Aparece, Aviso, Cargando, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion } from '../ui';
import { DesglosePendiente, LibroCuenta, TarjetaSaldo } from '../chofer/Cuenta';

export function InicioChofer({ encabezado, oculto }: { encabezado: ReactNode; oculto: boolean }) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { esTablet } = useDiseno();
  const [cuenta, setCuenta] = useState<CuentaChofer | null | undefined>(undefined);
  const hoy = hoyISO();
  const id = usuario?.conductor_id ?? null;

  useFocusEffect(
    useCallback(() => {
      if (id == null) return setCuenta(null);
      void cuentaDeChofer(db, id).then(setCuenta).catch(() => setCuenta(null));
    }, [db, id]),
  );

  const vigentes = cuenta?.asignaciones.filter((a) => a.desde <= hoy && (!a.hasta || a.hasta >= hoy)) ?? [];

  return (
    <Pantalla encabezado={encabezado} solape={36} barra="inicio">
      {cuenta === undefined ? (
        <Cargando filas={3} />
      ) : cuenta === null ? (
        <Aviso titulo="Tu cuenta no está vinculada" mensaje="Pídele al dueño de la flota que vincule tu usuario con tu ficha de chofer desde Cuenta → Usuarios." imagen={imagenes.vacios.choferes} />
      ) : (
        <>
          <Aparece>
            <TarjetaSaldo cuenta={cuenta} oculto={oculto} titulo={cuenta.saldo < 0 ? 'Tienes a favor' : 'Debes en total'} />
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={1} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
              <TituloSeccion titulo="Lo que falta liquidar" subtitulo="Cómo se forma tu saldo" />
              <DesglosePendiente cuenta={cuenta} oculto={oculto} />
            </Aparece>
            <Aparece indice={2} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
              <TituloSeccion titulo="Tu vehículo" />
              {vigentes.length === 0 ? (
                <Aviso titulo="Sin vehículo asignado" mensaje="Hoy no tienes un vehículo asignado." imagen={imagenes.vacios.vehiculos} />
              ) : (
                <Hoja relleno={espacios.m}>
                  {vigentes.map((a, i) => (
                    <View key={a.id}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja
                        icono="car-sport"
                        imagen={imagenTipo(a.tipo)}
                        texto={`${a.placa} · ${a.modelo}`}
                        detalle={`${nombreTurno(a.turno)} · ${a.modalidad === 'porcentaje' ? `te quedas el ${a.porcentaje_conductor} %` : `cuota ${formatearMonto(a.cuota)}`}`}
                      />
                    </View>
                  ))}
                </Hoja>
              )}
              <TituloSeccion titulo="Tus liquidaciones" accion={cuenta.liquidaciones.length ? 'Historial' : undefined} onAccion={() => router.push('/historial')} />
              {cuenta.liquidaciones.length === 0 ? (
                <Aviso titulo="Sin liquidaciones" mensaje="Cuando el dueño cierre una liquidación, la ves aquí con su comprobante." imagen={imagenes.vacios.liquidaciones} />
              ) : (
                <Hoja relleno={espacios.m}>
                  {cuenta.liquidaciones.slice(0, 4).map((l, i) => (
                    <View key={l.id}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja
                        icono="document-attach"
                        texto={`${fechaCorta(l.desde)} al ${fechaCorta(l.hasta)}${l.anulada ? ' · anulada' : ''}`}
                        detalle={oculto ? '•••' : textoSaldoFinal(l.saldo_final)}
                        onPress={() => router.push(`/liquidacion/${l.id}`)}
                      />
                    </View>
                  ))}
                </Hoja>
              )}
            </Aparece>
          </View>
          <Aparece indice={3} className="gap-m">
            <TituloSeccion titulo="Tu libro de cuenta" subtitulo="Cada movimiento con tu saldo acumulado" />
            {cuenta.libro.length === 0 ? (
              <Aviso titulo="Todavía no hay movimientos" mensaje="Tus entregas, adelantos y pagos aparecen aquí." imagen={imagenes.vacios.entregas} />
            ) : (
              <LibroCuenta filas={cuenta.libro.slice(0, 15)} hoy={hoy} oculto={oculto} />
            )}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
