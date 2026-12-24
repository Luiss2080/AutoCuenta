import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { nombreTurnoLiq } from '../src/components/liquidacion/Detalle';
import { Aparece, Avatar, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Insignia, OpcionHoja, Pantalla, Separador } from '../src/components/ui';
import { listarLiquidaciones, type Liquidacion } from '../src/db/liquidaciones';
import { fechaCorta } from '../src/lib/fechas';
import { formatearMonto, normalizarBusqueda } from '../src/lib/format';
import { textoSaldoFinal } from '../src/lib/liquidacion';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Filtro = 'cerradas' | 'anuladas' | 'todas';

/** Historial de liquidaciones (HU-05): buscar por chofer, ver anuladas y volver a compartir el comprobante. */
export default function Liquidaciones() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const [lista, setLista] = useState<Liquidacion[] | null>(null);
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('cerradas');

  const cargar = useCallback(async () => {
    setLista(await listarLiquidaciones(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const q = normalizarBusqueda(texto);
  const visibles = (lista ?? []).filter((l) => (filtro === 'todas' || (filtro === 'anuladas' ? !!l.anulada : !l.anulada)) && (!q || normalizarBusqueda(l.chofer).includes(q)));
  const cerradas = lista?.filter((l) => !l.anulada) ?? [];

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Liquidaciones"
          subtitulo={lista ? `${cerradas.length} cerradas · ${formatearMonto(cerradas.reduce((s, l) => s + l.total, 0))} entregado` : 'Comprobantes de los choferes'}
          onAtras={router.canGoBack() ? () => router.back() : undefined}
          acciones={puede('liquidar') ? <BotonRedondo icono="add" etiqueta="Nueva liquidación" onPress={() => router.push('/comprobante-liquidacion')} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por chofer" />
          <Chips
            opciones={[
              { valor: 'cerradas', texto: 'Cerradas', contador: cerradas.length },
              { valor: 'anuladas', texto: 'Anuladas', contador: (lista?.length ?? 0) - cerradas.length },
              { valor: 'todas', texto: 'Todas', contador: lista?.length },
            ]}
            valor={filtro}
            onCambiar={setFiltro}
            etiqueta="Filtrar"
          />
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando />
      ) : visibles.length === 0 ? (
        <Aviso
          titulo={lista.length ? 'Sin resultados' : 'Todavía no hay liquidaciones'}
          mensaje={lista.length ? 'Ninguna liquidación cumple el filtro.' : 'Cierra la primera liquidación de un chofer para entregarle su comprobante.'}
          imagen={lista.length ? imagenes.vacios.busqueda : imagenes.vacios.liquidaciones}
          accion={!lista.length && puede('liquidar') ? 'Liquidar' : undefined}
          iconoAccion="document-attach"
          onAccion={() => router.push('/comprobante-liquidacion')}
        />
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {visibles.map((l, i) => (
              <View key={l.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="document-attach"
                  inicio={<Avatar nombre={l.chofer} apagado={!!l.anulada} />}
                  texto={`${l.chofer} · N.° ${l.id}`}
                  detalle={`${l.desde === l.hasta ? fechaCorta(l.desde) : `${fechaCorta(l.desde)} al ${fechaCorta(l.hasta)}`} · ${nombreTurnoLiq(l.turno)}`}
                  derecha={
                    <View className="items-end gap-[3px]">
                      <Text className={`font-extra text-[14px] text-tinta ${l.anulada ? 'line-through' : ''}`}>{ocultarMontos ? '•••' : textoSaldoFinal(l.saldo_final)}</Text>
                      {l.anulada ? <Insignia texto="Anulada" tono="peligro" /> : null}
                    </View>
                  }
                  onPress={() => router.push(`/liquidacion/${l.id}`)}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
