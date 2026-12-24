import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Estadistica } from '../src/components/inicio/Piezas';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, OpcionHoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { agruparPorFecha } from '../src/db/historial';
import { borrarGasto, listarGastos, type Gasto } from '../src/db/gastos';
import { obtenerVehiculo } from '../src/db/vehiculos';
import { inicioMes, sumarDias, sumarMeses, tituloDia } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { CATEGORIAS, nombreCategoria } from '../src/ui/categorias';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Asume = 'todos' | 'dueno' | 'chofer';
type Periodo = 'mes' | 'pasado' | 'todo';

/** Gastos de la flota (HU-03): búsqueda, filtros por período, categoría y quién lo asume, deslizar para borrar. */
export default function Gastos() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { confirmar, avisar, toast } = useDialogos();
  const params = useLocalSearchParams<{ vehiculo?: string }>();
  const vehiculoId = params.vehiculo ? Number(params.vehiculo) : null;
  const [placa, setPlaca] = useState<string | null>(null);
  const [lista, setLista] = useState<Gasto[] | null>(null);
  const [texto, setTexto] = useState('');
  const [asume, setAsume] = useState<Asume>('todos');
  const [categoria, setCategoria] = useState<string>('todas');
  const [periodo, setPeriodo] = useState<Periodo>('mes');
  const hoy = hoyISO();
  const m = (n: number) => (ocultarMontos ? '•••' : formatearMonto(n));

  useEffect(() => {
    if (vehiculoId) void obtenerVehiculo(db, vehiculoId).then((v) => setPlaca(v?.placa ?? null));
  }, [db, vehiculoId]);

  const cargar = useCallback(async () => {
    const mes = inicioMes(hoy);
    const desde = periodo === 'mes' ? mes : periodo === 'pasado' ? sumarMeses(mes, -1) : undefined;
    const hasta = periodo === 'pasado' ? sumarDias(mes, -1) : undefined;
    setLista(
      await listarGastos(db, {
        vehiculoId,
        categoria: categoria === 'todas' ? null : categoria,
        asume: asume === 'todos' ? null : asume,
        texto,
        desde,
        hasta,
      }),
    );
  }, [db, vehiculoId, categoria, asume, texto, periodo, hoy]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function borrar(g: Gasto) {
    if (!(await confirmar({ titulo: `¿Borrar ${nombreCategoria(g.categoria).toLowerCase()} de ${m(g.monto)}?`, mensaje: '¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    try {
      await borrarGasto(db, g.id);
      toast({ texto: 'Gasto borrado', icono: 'trash' });
      void cargar();
    } catch (e) {
      void avisar({ titulo: 'No se pudo borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  const total = lista?.reduce((s, g) => s + g.monto, 0) ?? 0;
  const delDueno = lista?.filter((g) => !g.a_cargo_conductor).reduce((s, g) => s + g.monto, 0) ?? 0;
  const grupos = agruparPorFecha(lista ?? []);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={placa ? `Gastos de ${placa}` : 'Gastos'}
          subtitulo={lista ? `${lista.length} gastos · ${m(total)}` : 'De todos los vehículos'}
          onAtras={router.canGoBack() ? () => router.back() : undefined}
          acciones={puede('registrar') ? <BotonRedondo icono="add" etiqueta="Nuevo gasto" onPress={() => router.push({ pathname: '/gasto', params: vehiculoId ? { vehiculo: String(vehiculoId) } : {} })} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-m">
          <View className="flex-row gap-m">
            <Estadistica icono="briefcase" valor={m(delDueno)} etiqueta="a cargo del dueño" />
            <Estadistica icono="person" valor={m(total - delDueno)} etiqueta="a cargo de choferes" oscuro />
          </View>
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por placa, chofer, nota o comprobante" />
          <Chips
            opciones={[
              { valor: 'mes', texto: 'Este mes' },
              { valor: 'pasado', texto: 'Mes pasado' },
              { valor: 'todo', texto: 'Todo' },
            ]}
            valor={periodo}
            onCambiar={setPeriodo}
            etiqueta="Período"
          />
          <Chips
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'dueno', texto: 'Del dueño', icono: 'briefcase' },
              { valor: 'chofer', texto: 'Del chofer', icono: 'person' },
            ]}
            valor={asume}
            onCambiar={setAsume}
            etiqueta="Quién lo asume"
          />
          <Chips deslizable opciones={[{ valor: 'todas', texto: 'Todas' }, ...CATEGORIAS.map((c) => ({ valor: c.valor as string, texto: c.texto, icono: c.icono }))]} valor={categoria} onCambiar={setCategoria} etiqueta="Categoría" />
        </Hoja>
      </Aparece>

      {!lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={texto || categoria !== 'todas' || asume !== 'todos' ? 'Sin resultados' : 'Sin gastos en este período'}
          mensaje="Registra el combustible, los repuestos, el lavado y lo demás para ver la ganancia real de cada vehículo."
          imagen={texto ? imagenes.vacios.busqueda : imagenes.vacios.gastos}
          accion={puede('registrar') ? 'Registrar gasto' : undefined}
          iconoAccion="add-circle"
          onAccion={() => router.push({ pathname: '/gasto', params: vehiculoId ? { vehiculo: String(vehiculoId) } : {} })}
        />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={g.fecha} indice={Math.min(gi + 1, 8)} className="gap-s">
            <Text className="px-xs text-[13px] font-extra uppercase tracking-[0.5px] text-gris">{tituloDia(g.fecha, hoy)}</Text>
            <Hoja relleno={espacios.m}>
              {g.items.map((x, i) => (
                <View key={x.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaDeslizable acciones={puede('registrar') && !x.liquidacion_id ? [{ texto: 'Borrar', icono: 'trash', color: pal.peligro, onPress: () => void borrar(x) }] : []}>
                    <View className="bg-superficie">
                      <OpcionHoja
                        icono="receipt"
                        imagen={imagenCategoria(x.categoria)}
                        texto={`${nombreCategoria(x.categoria)} · ${x.placa}`}
                        detalle={[x.a_cargo_conductor ? `a cargo de ${x.chofer ?? 'chofer'}` : 'a cargo del dueño', x.comprobante, x.nota, x.liquidacion_id ? 'liquidado' : null].filter(Boolean).join(' · ')}
                        derecha={<Text className="font-extra text-[14.5px] text-tinta">{m(x.monto)}</Text>}
                        onPress={puede('registrar') ? () => router.push({ pathname: '/gasto', params: { id: String(x.id) } }) : undefined}
                      />
                    </View>
                  </FilaDeslizable>
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
    </Pantalla>
  );
}
