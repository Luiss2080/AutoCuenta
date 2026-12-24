import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { DesglosePendiente, LibroCuenta, TarjetaSaldo } from '../../src/components/chofer/Cuenta';
import { ListaAsignaciones } from '../../src/components/flota/Asignaciones';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { leerAjuste } from '../../src/db/ajustes';
import { borrarChofer, cambiarActivoChofer } from '../../src/db/choferes';
import { cuentaDeChofer, type CuentaChofer } from '../../src/db/cuenta';
import { mensajeSaldo } from '../../src/lib/cuenta';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { textoSaldoFinal } from '../../src/lib/liquidacion';
import { mostrarTelefono } from '../../src/lib/telefono';
import { NOMBRE } from '../../src/theme';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';
import { mandarWhatsApp } from '../../src/ui/whatsapp';

const LIBRO = 20;

/** Cuenta del chofer (HU-02, HU-04): saldo, lo pendiente de liquidar, libro con saldo acumulado y liquidaciones. */
export default function CuentaDelChofer() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { confirmar, avisar, opciones } = useDialogos();
  const { esTablet } = useDiseno();
  const [cuenta, setCuenta] = useState<CuentaChofer | null | undefined>(undefined);
  const [cuantos, setCuantos] = useState(LIBRO);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setCuenta(await cuentaDeChofer(db, Number(id)));
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/vehiculos-y-choferes', params: { pestana: 'choferes' } }));
  if (cuenta === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Chofer" onAtras={volver} />}>{<Cargando filas={3} />}</Pantalla>;
  if (cuenta === null) return <Pantalla encabezado={<EncabezadoApp titulo="Chofer" onAtras={volver} />}>{<Aviso titulo="No existe" mensaje="Este chofer ya no está en la flota." imagen={imagenes.vacios.busqueda} />}</Pantalla>;

  const c = cuenta.chofer;

  async function whatsapp() {
    const flota = (await leerAjuste(db, 'flota_nombre')) ?? NOMBRE;
    const motivo = await mandarWhatsApp(c, mensajeSaldo({ flota, chofer: c.nombre.split(' ')[0], saldo: cuenta!.saldo, pendiente: cuenta!.pendiente }));
    if (motivo) void avisar({ titulo: 'No se puede mandar', mensaje: motivo, tipo: 'aviso' });
  }

  async function cambiarActivo() {
    const baja = !!c.activo;
    const ok = await confirmar({
      titulo: baja ? `¿Dar de baja a ${c.nombre}?` : `¿Reactivar a ${c.nombre}?`,
      mensaje: baja
        ? `Se terminan hoy sus asignaciones. Su cuenta se conserva.${cuenta!.saldo > 0 ? ` Todavía debe ${formatearMonto(cuenta!.saldo)}.` : ''}`
        : 'Vuelve a la lista. Asígnalo a un vehículo para registrar entregas.',
      icono: baja ? 'person-remove-outline' : 'person-add-outline',
      textoAceptar: baja ? 'Dar de baja' : 'Reactivar',
    });
    if (!ok) return;
    await cambiarActivoChofer(db, c.id, !baja, hoy);
    void cargar();
  }

  async function borrar() {
    const ok = await confirmar({
      titulo: `¿Borrar a ${c.nombre}?`,
      mensaje: `¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. Se borran sus datos, entregas, adelantos, pagos y liquidaciones. Los gastos de los vehículos se conservan.${cuenta!.saldo > 0 ? ` Todavía debe ${formatearMonto(cuenta!.saldo)}.` : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    await borrarChofer(db, c.id);
    await avisar({ titulo: 'Chofer borrado', tipo: 'exito' });
    volver();
  }

  function menu() {
    opciones(c.nombre, [
      { icono: 'create', texto: 'Editar datos', onPress: () => router.push({ pathname: '/chofer', params: { id: String(c.id) } }) },
      { icono: c.activo ? 'person-remove' : 'person-add', texto: c.activo ? 'Dar de baja' : 'Reactivar', onPress: () => void cambiarActivo() },
      ...(puede('borrar') ? [{ icono: 'trash' as const, texto: 'Borrar chofer y sus datos', peligro: true, onPress: () => void borrar() }] : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={c.nombre}
      subtitulo={[c.activo ? 'Chofer' : 'Dado de baja', c.telefono ? mostrarTelefono(c.telefono) : null, c.documento].filter(Boolean).join(' · ')}
      onAtras={volver}
      acciones={
        <>
          <BotonRedondo icono="logo-whatsapp" etiqueta="Mandar saldo por WhatsApp" onPress={() => void whatsapp()} />
          {puede('flota') ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null}
        </>
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <TarjetaSaldo cuenta={cuenta} oculto={ocultarMontos} />
      </Aparece>
      {puede('registrar') ? (
        <Aparece indice={1} className="flex-row gap-m">
          <BotonDegradado className="flex-1" variante="contorno" texto="Adelanto o pago" icono="wallet-outline" onPress={() => router.push({ pathname: '/saldo', params: { chofer: String(c.id) } })} />
          {puede('liquidar') ? <BotonDegradado className="flex-1" texto="Liquidar" icono="document-attach-outline" onPress={() => router.push({ pathname: '/comprobante-liquidacion', params: { chofer: String(c.id) } })} /> : null}
        </Aparece>
      ) : null}

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={2} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
          <TituloSeccion titulo="Lo que falta liquidar" subtitulo="Cómo se forma el saldo" />
          <DesglosePendiente cuenta={cuenta} oculto={ocultarMontos} />
          <TituloSeccion
            titulo="Vehículos y turnos"
            accion={puede('flota') && c.activo ? 'Asignar' : undefined}
            onAccion={() => router.push({ pathname: '/asignar', params: { chofer: String(c.id) } })}
          />
          {cuenta.asignaciones.length === 0 ? (
            <Aviso titulo="Sin vehículo" mensaje="Asígnalo a un vehículo y a un turno." imagen={imagenes.vacios.vehiculos} />
          ) : (
            <ListaAsignaciones asignaciones={cuenta.asignaciones} ver="chofer" editable={puede('flota')} onCambio={() => void cargar()} />
          )}
        </Aparece>
        <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
          <TituloSeccion titulo="Liquidaciones" subtitulo={cuenta.liquidaciones.length ? `${cuenta.liquidaciones.length} cerradas` : undefined} />
          {cuenta.liquidaciones.length === 0 ? (
            <Aviso titulo="Sin liquidaciones" mensaje="Cierra la primera para entregarle su comprobante." imagen={imagenes.vacios.liquidaciones} />
          ) : (
            <Hoja relleno={espacios.m}>
              {cuenta.liquidaciones.slice(0, 5).map((l, i) => (
                <View key={l.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="document-attach"
                    texto={`${fechaCorta(l.desde)} al ${fechaCorta(l.hasta)}${l.anulada ? ' · anulada' : ''}`}
                    detalle={ocultarMontos ? '•••' : `Entregó ${formatearMonto(l.total)} · ${textoSaldoFinal(l.saldo_final)}`}
                    onPress={() => router.push(`/liquidacion/${l.id}`)}
                  />
                </View>
              ))}
            </Hoja>
          )}
        </Aparece>
      </View>

      <Aparece indice={4} className="gap-m">
        <TituloSeccion titulo="Libro de la cuenta" subtitulo="Cada movimiento con el saldo acumulado" />
        {cuenta.libro.length === 0 ? (
          <Aviso titulo="Todavía no hay movimientos" mensaje="Sus entregas, gastos a su cargo, adelantos y pagos aparecen aquí." imagen={imagenes.vacios.saldos} />
        ) : (
          <>
            <LibroCuenta filas={cuenta.libro.slice(0, cuantos)} hoy={hoy} oculto={ocultarMontos} />
            {cuenta.libro.length > cuantos ? <BotonDegradado variante="contorno" texto={`Ver ${Math.min(LIBRO, cuenta.libro.length - cuantos)} más`} icono="chevron-down" onPress={() => setCuantos((n) => n + LIBRO)} /> : null}
          </>
        )}
      </Aparece>
    </Pantalla>
  );
}
