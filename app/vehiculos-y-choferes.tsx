import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { FilaChofer, FilaVehiculo } from '../src/components/flota/Filas';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos, VerMas, type OpcionChip } from '../src/components/ui';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { cambiarFavoritoVehiculo, listarVehiculos, type VehiculoResumen } from '../src/db/vehiculos';
import { sumarDias } from '../src/lib/fechas';
import { hoyISO, normalizarBusqueda } from '../src/lib/format';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

const TANDA = 60;
type Pestana = 'vehiculos' | 'choferes';
type Filtro = 'activos' | 'alerta' | 'inactivos';
type Orden = 'nombre' | 'monto';

/** Vehículos y choferes (HU-01): pestañas, buscador, filtros, orden y menú con opciones. */
export default function VehiculosYChoferes() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { opciones: abrirOpciones, toast } = useDialogos();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const params = useLocalSearchParams<{ pestana?: string }>();
  const [pestana, setPestana] = useState<Pestana>(params.pestana === 'choferes' ? 'choferes' : 'vehiculos');
  const [vehiculos, setVehiculos] = useState<VehiculoResumen[] | null>(null);
  const [choferes, setChoferes] = useState<ChoferResumen[] | null>(null);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('activos');
  const [orden, setOrden] = useState<Orden>('nombre');
  const [cuantos, setCuantos] = useState(TANDA);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const d = hoyISO();
      const [v, c] = await Promise.all([listarVehiculos(db, d, `${d.slice(0, 7)}-01`), listarChoferes(db, d)]);
      setVehiculos(v);
      setChoferes(c);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const cumpleV: Record<Filtro, (v: VehiculoResumen) => boolean> = {
    activos: (v) => !!v.activo,
    alerta: (v) => !!v.activo && (!v.choferes || [v.seguro_vence, v.revision_vence].some((f) => f && f <= sumarDias(hoy, 30))),
    inactivos: (v) => !v.activo,
  };
  const cumpleC: Record<Filtro, (c: ChoferResumen) => boolean> = {
    activos: (c) => !!c.activo,
    alerta: (c) => !!c.activo && c.saldo > 0,
    inactivos: (c) => !c.activo,
  };

  const visibles = useMemo(() => {
    const q = normalizarBusqueda(busqueda);
    if (pestana === 'vehiculos') {
      const l = (vehiculos ?? []).filter((v) => cumpleV[filtro](v) && (!q || normalizarBusqueda(`${v.placa} ${v.modelo} ${v.choferes ?? ''}`).includes(q)));
      return l.sort(orden === 'monto' ? (a, b) => b.entregado_mes - a.entregado_mes : (a, b) => b.favorito - a.favorito || a.placa.localeCompare(b.placa));
    }
    const l = (choferes ?? []).filter((c) => cumpleC[filtro](c) && (!q || normalizarBusqueda(`${c.nombre} ${c.vehiculos ?? ''} ${c.telefono ?? ''}`).includes(q)));
    return l.sort(orden === 'monto' ? (a, b) => b.saldo - a.saldo : (a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehiculos, choferes, pestana, busqueda, filtro, orden, hoy]);

  // Al cambiar el filtro se vuelve a la primera tanda.
  const [claveLista, setClaveLista] = useState('');
  const clave = `${pestana}|${busqueda}|${filtro}|${orden}`;
  if (clave !== claveLista) {
    setClaveLista(clave);
    setCuantos(TANDA);
  }

  function menuVehiculo(v: VehiculoResumen) {
    abrirOpciones(v.placa, [
      { icono: 'car-sport', texto: 'Ver ficha', onPress: () => router.push(`/detalle/${v.id}`) },
      ...(puede('flota') ? [{ icono: 'person-add' as const, texto: 'Asignar chofer', onPress: () => router.push({ pathname: '/asignar', params: { vehiculo: String(v.id) } }) }] : []),
      ...(puede('registrar') ? [{ icono: 'receipt' as const, texto: 'Registrar gasto', onPress: () => router.push({ pathname: '/gasto', params: { vehiculo: String(v.id) } }) }] : []),
      {
        icono: v.favorito ? 'star-outline' : 'star',
        texto: v.favorito ? 'Quitar de favoritos' : 'Marcar como favorito',
        onPress: () =>
          void cambiarFavoritoVehiculo(db, v.id, !v.favorito).then(async () => {
            await cargar();
            toast({ texto: v.favorito ? 'Quitado de favoritos' : 'Agregado a favoritos', icono: 'star', accion: { texto: 'Deshacer', onPress: () => void cambiarFavoritoVehiculo(db, v.id, !!v.favorito).then(cargar) } });
          }),
      },
    ]);
  }

  function menuChofer(c: ChoferResumen) {
    abrirOpciones(c.nombre, [
      { icono: 'person', texto: 'Ver cuenta', onPress: () => router.push(`/chofer/${c.id}`) },
      ...(puede('registrar') ? [{ icono: 'wallet' as const, texto: 'Adelanto o pago', onPress: () => router.push({ pathname: '/saldo', params: { chofer: String(c.id) } }) }] : []),
      ...(puede('liquidar') ? [{ icono: 'document-attach' as const, texto: 'Liquidar', onPress: () => router.push({ pathname: '/comprobante-liquidacion', params: { chofer: String(c.id) } }) }] : []),
    ]);
  }

  const lista = pestana === 'vehiculos' ? vehiculos : choferes;
  const total = (f: Filtro) => (pestana === 'vehiculos' ? vehiculos?.filter(cumpleV[f]).length : choferes?.filter(cumpleC[f]).length);
  const filtros: OpcionChip<Filtro>[] = [
    { valor: 'activos', texto: 'Activos', contador: total('activos') },
    { valor: 'alerta', texto: pestana === 'vehiculos' ? 'Con alertas' : 'Con deuda', contador: total('alerta') },
    { valor: 'inactivos', texto: 'Inactivos', contador: total('inactivos') },
  ];
  const mostrados = visibles.slice(0, cuantos);
  const verMas = <VerMas restan={visibles.length - mostrados.length} tanda={TANDA} nombre={pestana === 'vehiculos' ? ['vehículo', 'vehículos'] : ['chofer', 'choferes']} onPress={() => setCuantos((n) => n + TANDA)} />;

  const fila = (x: VehiculoResumen | ChoferResumen) =>
    pestana === 'vehiculos' ? (
      <FilaVehiculo vehiculo={x as VehiculoResumen} hoy={hoy} oculto={ocultarMontos} onMenu={() => menuVehiculo(x as VehiculoResumen)} />
    ) : (
      <FilaChofer chofer={x as ChoferResumen} hoy={hoy} oculto={ocultarMontos} onMenu={() => menuChofer(x as ChoferResumen)} />
    );

  const encabezado = (
    <EncabezadoApp
      titulo="Tu flota"
      subtitulo={vehiculos && choferes ? `${vehiculos.filter((v) => v.activo).length} vehículos · ${choferes.filter((c) => c.activo).length} choferes` : 'Vehículos y choferes'}
      acciones={
        puede('flota') ? (
          <BotonRedondo icono={pestana === 'vehiculos' ? 'add' : 'person-add'} etiqueta={pestana === 'vehiculos' ? 'Nuevo vehículo' : 'Nuevo chofer'} onPress={() => router.push(pestana === 'vehiculos' ? '/nuevo' : '/chofer')} />
        ) : null
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado} barra="flota">
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-m">
          <Chips
            opciones={[
              { valor: 'vehiculos', texto: 'Vehículos', icono: 'car-sport', contador: vehiculos?.length },
              { valor: 'choferes', texto: 'Choferes', icono: 'people', contador: choferes?.length },
            ]}
            valor={pestana}
            onCambiar={setPestana}
            etiqueta="Ver"
          />
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder={pestana === 'vehiculos' ? 'Buscar por placa, modelo o chofer' : 'Buscar por nombre, vehículo o celular'} />
          <Chips opciones={filtros} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar" />
          <View className="flex-row flex-wrap items-center gap-s">
            <Text className="text-[13px] font-negrita text-gris">Ordenar:</Text>
            <Chips
              opciones={[
                { valor: 'nombre', texto: 'A-Z', icono: 'text' },
                { valor: 'monto', texto: pestana === 'vehiculos' ? 'Entregado' : 'Deuda', icono: 'cash' },
              ]}
              valor={orden}
              onCambiar={setOrden}
              etiqueta="Ordenar"
            />
          </View>
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={pestana === 'vehiculos' ? 'Todavía no hay vehículos' : 'Todavía no hay choferes'}
          mensaje={pestana === 'vehiculos' ? 'Carga cada vehículo con su placa, modelo y cuota diaria.' : 'Carga a tus choferes con su nombre y celular para asignarlos a un vehículo.'}
          imagen={pestana === 'vehiculos' ? imagenes.vacios.vehiculos : imagenes.vacios.choferes}
          accion={puede('flota') ? (pestana === 'vehiculos' ? 'Agregar vehículo' : 'Agregar chofer') : undefined}
          iconoAccion="add-circle"
          onAccion={() => router.push(pestana === 'vehiculos' ? '/nuevo' : '/chofer')}
        />
      ) : visibles.length === 0 ? (
        <Aviso titulo="Sin resultados" mensaje={busqueda ? `Nada coincide con «${busqueda}».` : 'Nadie cumple este filtro.'} imagen={imagenes.vacios.busqueda} />
      ) : esTablet ? (
        <View>
          <View className="flex-row flex-wrap gap-m">
            {mostrados.map((x, i) => (
              <Aparece key={x.id} indice={i % TANDA} style={{ width: anchoCelda(anchoUtil, columnas, 12) }}>
                <Hoja relleno={espacios.m}>{fila(x)}</Hoja>
              </Aparece>
            ))}
          </View>
          {verMas}
        </View>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {mostrados.map((x, i) => (
              <View key={x.id}>
                {i > 0 ? <Separador /> : null}
                {fila(x)}
              </View>
            ))}
          </Hoja>
          {verMas}
        </Aparece>
      )}
    </Pantalla>
  );
}
