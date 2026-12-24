import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Text } from '../../src/components/Texto';
import { ListaAsignaciones } from '../../src/components/flota/Asignaciones';
import { Estadistica } from '../../src/components/inicio/Piezas';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Insignia, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { asignacionesDeVehiculo, type Asignacion } from '../../src/db/asignaciones';
import { entregasDeVehiculo, type Entrega } from '../../src/db/entregas';
import { listarGastos, type Gasto } from '../../src/db/gastos';
import { borrarVehiculo, cambiarActivoVehiculo, cambiarFavoritoVehiculo, contarDatosVehiculo, listarVehiculos, type VehiculoResumen } from '../../src/db/vehiculos';
import { diferenciaEntrega } from '../../src/lib/cuenta';
import { diasEntre, fechaAmigable, fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { nombreTipo, nombreTurno } from '../../src/lib/flota';
import { colores } from '../../src/theme';
import { imagenCategoria, imagenTipo, imagenes } from '../../src/ui/imagenes';
import { nombreCategoria } from '../../src/ui/categorias';
import { useDiseno } from '../../src/ui/diseno';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';

type Datos = { v: VehiculoResumen; asignaciones: Asignacion[]; entregas: (Entrega & { chofer: string; turno: string })[]; gastos: Gasto[] };

/** Ficha del vehículo: choferes por turno, entregas, gastos y lo que dejó en el mes (HU-01, HU-06). */
export default function DetalleVehiculo() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { confirmar, avisar, toast, opciones } = useDialogos();
  const { esTablet } = useDiseno();
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);
  const hoy = hoyISO();
  const m = (n: number) => (ocultarMontos ? '•••' : formatearMonto(n));

  const cargar = useCallback(async () => {
    const d = hoyISO();
    const lista = await listarVehiculos(db, d, `${d.slice(0, 7)}-01`);
    const v = lista.find((x) => x.id === Number(id));
    if (!v) return setDatos(null);
    const [asignaciones, entregas, gastos] = await Promise.all([asignacionesDeVehiculo(db, v.id), entregasDeVehiculo(db, v.id, 10), listarGastos(db, { vehiculoId: v.id, limite: 10 })]);
    setDatos({ v, asignaciones, entregas, gastos });
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/vehiculos-y-choferes'));

  if (datos === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Vehículo" onAtras={volver} />}>{<Cargando filas={3} />}</Pantalla>;
  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Vehículo" onAtras={volver} />}>{<Aviso titulo="No existe" mensaje="Este vehículo ya no está en la flota." imagen={imagenes.vacios.busqueda} />}</Pantalla>;

  const { v } = datos;

  async function cambiarActivo() {
    const desactivar = !!v.activo;
    const ok = await confirmar({
      titulo: desactivar ? `¿Desactivar ${v.placa}?` : `¿Reactivar ${v.placa}?`,
      mensaje: desactivar ? 'Se terminan hoy sus asignaciones y deja de pedir entregas. Su historial se conserva.' : 'Vuelve a la lista de la flota. Asígnale un chofer para registrar entregas.',
      icono: desactivar ? 'pause-circle-outline' : 'play-circle-outline',
      textoAceptar: desactivar ? 'Desactivar' : 'Reactivar',
    });
    if (!ok) return;
    await cambiarActivoVehiculo(db, v.id, !desactivar, hoy);
    void cargar();
  }

  async function borrar() {
    const n = await contarDatosVehiculo(db, v.id);
    const ok = await confirmar({
      titulo: `¿Borrar ${v.placa}?`,
      mensaje: `¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. Se borran también ${n.entregas} entregas y ${n.gastos} gastos.${n.liquidadas ? ` ${n.liquidadas} entregas ya están en liquidaciones cerradas: esas liquidaciones quedan con sus totales.` : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    await borrarVehiculo(db, v.id);
    await avisar({ titulo: 'Vehículo borrado', tipo: 'exito' });
    volver();
  }

  function menu() {
    opciones(v.placa, [
      { icono: 'create', texto: 'Editar datos', onPress: () => router.push({ pathname: '/nuevo', params: { id: String(v.id) } }) },
      { icono: v.activo ? 'pause-circle' : 'play-circle', texto: v.activo ? 'Desactivar' : 'Reactivar', onPress: () => void cambiarActivo() },
      ...(puede('borrar') ? [{ icono: 'trash' as const, texto: 'Borrar vehículo', peligro: true, onPress: () => void borrar() }] : []),
    ]);
  }

  async function favorito() {
    await cambiarFavoritoVehiculo(db, v.id, !v.favorito);
    toast({ texto: v.favorito ? 'Quitado de favoritos' : 'Agregado a favoritos', icono: 'star' });
    void cargar();
  }

  const vencimientos = [
    { que: 'Seguro', fecha: v.seguro_vence },
    { que: 'Revisión técnica', fecha: v.revision_vence },
  ];

  const encabezado = (
    <EncabezadoApp
      titulo={v.placa}
      subtitulo={`${nombreTipo(v.tipo)} · ${v.modelo}${v.anio ? ` ${v.anio}` : ''}`}
      onAtras={volver}
      acciones={
        <>
          <BotonRedondo icono={v.favorito ? 'star' : 'star-outline'} etiqueta={v.favorito ? 'Quitar de favoritos' : 'Marcar como favorito'} onPress={() => void favorito()} />
          {puede('flota') ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null}
        </>
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <View className="h-[84px] w-[84px] items-center justify-center rounded-tarjeta bg-marca-suave">
              <Image source={imagenTipo(v.tipo)} style={{ width: 76, height: 76 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            </View>
            <View className="flex-1 gap-xs">
              <Text className="text-[14px] text-gris">Dejó este mes</Text>
              <Text className="font-extra text-[30px] text-tinta" adjustsFontSizeToFit numberOfLines={1}>
                {m(v.entregado_mes - v.gastos_dueno_mes)}
              </Text>
              <View className="flex-row flex-wrap gap-xs">
                <Insignia texto={v.activo ? 'Activo' : 'Inactivo'} tono={v.activo ? 'exito' : 'neutro'} />
                {v.color ? <Insignia texto={v.color} tono="neutro" icono="color-palette" /> : null}
              </View>
            </View>
          </View>
          <View className="my-xs h-px bg-linea" />
          <View className="flex-row gap-m">
            <Estadistica icono="cash" valor={m(v.entregado_mes)} etiqueta="entregado" />
            <Estadistica icono="receipt" valor={m(v.gastos_dueno_mes)} etiqueta="gastos del dueño" oscuro />
          </View>
        </Hoja>
      </Aparece>

      {puede('registrar') && v.activo ? (
        <Aparece indice={1} className="flex-row gap-m">
          {puede('flota') ? <BotonDegradado className="flex-1" texto="Asignar chofer" icono="person-add-outline" onPress={() => router.push({ pathname: '/asignar', params: { vehiculo: String(v.id) } })} /> : null}
          <BotonDegradado className="flex-1" variante="contorno" texto="Gasto" icono="receipt-outline" onPress={() => router.push({ pathname: '/gasto', params: { vehiculo: String(v.id) } })} />
        </Aparece>
      ) : null}

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={2} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
          <TituloSeccion titulo="Choferes y turnos" subtitulo={`Cuota por defecto ${m(v.cuota)} por día`} />
          {datos.asignaciones.length === 0 ? (
            <Aviso titulo="Sin chofer" mensaje="Asígnale un chofer y un turno para registrar sus entregas." imagen={imagenes.vacios.choferes} />
          ) : (
            <ListaAsignaciones asignaciones={datos.asignaciones} ver="vehiculo" editable={puede('flota')} onCambio={() => void cargar()} />
          )}
          <TituloSeccion titulo="Vencimientos" />
          <Hoja relleno={espacios.m}>
            {vencimientos.map((x, i) => {
              const dias = x.fecha ? diasEntre(hoy, x.fecha) : null;
              return (
                <View key={x.que}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono={x.que === 'Seguro' ? 'shield-checkmark' : 'construct'}
                    texto={x.que}
                    detalle={x.fecha ? `Vence el ${fechaCorta(x.fecha)}` : 'Sin fecha cargada'}
                    derecha={dias == null ? undefined : <Insignia texto={dias < 0 ? 'Vencido' : `${dias} días`} tono={dias < 0 ? 'peligro' : dias <= 30 ? 'aviso' : 'exito'} icono="alarm" />}
                  />
                </View>
              );
            })}
          </Hoja>
        </Aparece>

        <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
          <TituloSeccion titulo="Últimas entregas" />
          {datos.entregas.length === 0 ? (
            <Aviso titulo="Sin entregas" mensaje="Las entregas de sus choferes aparecen aquí." imagen={imagenes.vacios.entregas} />
          ) : (
            <Hoja relleno={espacios.m}>
              {datos.entregas.map((e, i) => {
                const d = diferenciaEntrega(e);
                return (
                  <View key={e.id}>
                    {i > 0 ? <Separador /> : null}
                    <OpcionHoja
                      icono={e.libre ? 'bed' : 'cash'}
                      texto={`${e.chofer} · ${nombreTurno(e.turno)}`}
                      detalle={`${fechaAmigable(e.fecha, hoy)} · ${e.libre ? 'día libre' : d < 0 ? `faltan ${m(-d)}` : d > 0 ? `sobran ${m(d)}` : 'completa'}`}
                      derecha={<Text className="font-extra text-[14.5px] text-tinta">{e.libre ? '—' : m(e.entregado)}</Text>}
                    />
                  </View>
                );
              })}
            </Hoja>
          )}
          <TituloSeccion titulo="Últimos gastos" accion="Ver todos" onAccion={() => router.push({ pathname: '/gastos', params: { vehiculo: String(v.id) } })} />
          {datos.gastos.length === 0 ? (
            <Aviso titulo="Sin gastos" mensaje="Combustible, repuestos, lavado y más." imagen={imagenes.vacios.gastos} />
          ) : (
            <Hoja relleno={espacios.m}>
              {datos.gastos.map((g, i) => (
                <View key={g.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="receipt"
                    imagen={imagenCategoria(g.categoria)}
                    texto={nombreCategoria(g.categoria)}
                    detalle={`${fechaAmigable(g.fecha, hoy)} · ${g.a_cargo_conductor ? `a cargo de ${g.chofer ?? 'chofer'}` : 'a cargo del dueño'}`}
                    derecha={
                      <View className="flex-row items-center gap-xs">
                        {g.liquidacion_id ? <Ionicons name="lock-closed" size={13} color={colores.textoSuave} accessibilityLabel="Liquidado" /> : null}
                        <Text className="font-extra text-[14.5px] text-tinta">{m(g.monto)}</Text>
                      </View>
                    }
                    onPress={puede('registrar') ? () => router.push({ pathname: '/gasto', params: { id: String(g.id) } }) : undefined}
                  />
                </View>
              ))}
            </Hoja>
          )}
        </Aparece>
      </View>
    </Pantalla>
  );
}
