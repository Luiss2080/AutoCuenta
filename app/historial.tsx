import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaEvento, rutaEvento } from '../src/components/FilaEvento';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { agruparPorFecha, listarEventos, type Evento, type FiltroEvento } from '../src/db/historial';
import { compartirTexto } from '../src/lib/archivos';
import { csv } from '../src/lib/documentos';
import { tituloDia } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';

const PAGINA = 40;

/** Historial de la flota (o del propio chofer): chips por tipo, buscador, agrupado por día, más páginas y CSV. */
export default function Historial() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { avisar } = useDialogos();
  const hoy = hoyISO();
  const equipo = puede('ver_flota');
  const choferId = equipo ? null : (usuario?.conductor_id ?? -1);
  const [filtro, setFiltro] = useState<FiltroEvento>('todos');
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [lista, setLista] = useState<Evento[] | null>(null);
  const [hayMas, setHayMas] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  // Espera a que dejes de escribir para buscar.
  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => {
    const primera = await listarEventos(db, { filtro, texto: buscado, choferId, limite: PAGINA });
    setLista(primera);
    setHayMas(primera.length === PAGINA);
  }, [db, filtro, buscado, choferId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function verMas() {
    if (!lista) return;
    setCargandoMas(true);
    const mas = await listarEventos(db, { filtro, texto: buscado, choferId, limite: PAGINA, desplazamiento: lista.length });
    setLista([...lista, ...mas]);
    setHayMas(mas.length === PAGINA);
    setCargandoMas(false);
  }

  async function exportar() {
    const todos = await listarEventos(db, { filtro, texto: buscado, choferId, limite: 100000 });
    if (!todos.length) return void avisar({ titulo: 'No hay movimientos para exportar', tipo: 'info' });
    try {
      await compartirTexto(
        `autocuenta-historial-${hoy}.csv`,
        csv(
          ['fecha', 'tipo', 'quien', 'detalle', 'monto', 'diferencia'],
          todos.map((e) => [e.fecha, e.tipo, e.titulo, e.detalle, e.monto, e.diferencia ?? '']),
        ),
        'text/csv',
      );
    } catch (e) {
      void avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  const grupos = agruparPorFecha(lista ?? []);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Historial"
          subtitulo={equipo ? 'Entregas, gastos, adelantos y liquidaciones' : 'Tus movimientos'}
          onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          acciones={<BotonRedondo icono="share-outline" etiqueta="Exportar como CSV" onPress={() => void exportar()} />}
        />
      }
      barra={equipo ? undefined : 'historial'}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder={equipo ? 'Buscar chofer, placa o nota' : 'Buscar placa o nota'} />
          <Chips<FiltroEvento>
            etiqueta="Tipo de movimiento"
            deslizable
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'entregas', texto: 'Entregas', icono: 'cash-outline' },
              { valor: 'gastos', texto: 'Gastos', icono: 'receipt-outline' },
              { valor: 'cuenta', texto: 'Adelantos y pagos', icono: 'wallet-outline' },
              { valor: 'liquidaciones', texto: 'Liquidaciones', icono: 'document-attach-outline' },
            ]}
          />
        </Hoja>
      </Aparece>

      {!lista ? (
        <Cargando filas={6} />
      ) : lista.length === 0 ? (
        <Aviso titulo="No hay movimientos" mensaje={buscado || filtro !== 'todos' ? 'Prueba con otro filtro o quita la búsqueda.' : 'Las entregas y los gastos aparecen aquí apenas los registres.'} imagen={imagenes.vacios.busqueda} />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={g.fecha} indice={Math.min(gi + 1, 8)} className="gap-s">
            <View className="flex-row items-center justify-between px-xs">
              <Text className="font-extra text-[14px] text-tinta">{tituloDia(g.fecha, hoy)}</Text>
              <Text className="text-[12.5px] text-gris">{g.items.length === 1 ? '1 movimiento' : `${g.items.length} movimientos`}</Text>
            </View>
            <Hoja relleno={12}>
              {g.items.map((e, i) => {
                const ruta = equipo || e.tipo === 'liquidacion' ? rutaEvento(e) : null;
                return (
                  <View key={e.clave}>
                    {i > 0 ? <Separador /> : null}
                    <FilaEvento evento={e} ocultarMonto={ocultarMontos} onPress={ruta ? () => router.push(ruta as never) : undefined} />
                  </View>
                );
              })}
            </Hoja>
          </Aparece>
        ))
      )}
      {hayMas ? <BotonDegradado variante="contorno" texto={`Ver ${PAGINA} más`} icono="chevron-down" onPress={() => void verMas()} cargando={cargandoMas} /> : null}
    </Pantalla>
  );
}
