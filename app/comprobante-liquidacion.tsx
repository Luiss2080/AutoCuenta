import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Selector } from '../src/components/flota/Selector';
import { EntregasLiquidacion, ResumenLiquidacion } from '../src/components/liquidacion/Detalle';
import { Aparece, Avatar, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { cerrarLiquidacion, vistaPrevia, type VistaPrevia } from '../src/db/liquidaciones';
import { fechaCorta, sumarDias } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { PERIODOS, TURNOS_LIQUIDACION, rangoPeriodo, textoSaldoFinal, validarRango, type Periodo } from '../src/lib/liquidacion';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Liquidación del chofer (HU-05): período diario, semanal o por turno, vista previa, cierre y comprobante. */
export default function ComprobanteLiquidacion() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { usuario } = useSesion();
  const { confirmar, avisar } = useDialogos();
  const params = useLocalSearchParams<{ chofer?: string }>();
  const hoy = hoyISO();
  const [choferes, setChoferes] = useState<ChoferResumen[] | null>(null);
  const [choferId, setChoferId] = useState<number | null>(params.chofer ? Number(params.chofer) : null);
  const [periodo, setPeriodo] = useState<Periodo>('semana');
  const [desde, setDesde] = useState<string | null>(sumarDias(hoy, -6));
  const [hasta, setHasta] = useState<string | null>(hoy);
  const [turno, setTurno] = useState<string>('todos');
  const [resultado, setResultado] = useState<{ clave: string; v: VistaPrevia } | null>(null);
  const [cerrando, setCerrando] = useState(false);

  useEffect(() => {
    void listarChoferes(db, hoy).then(setChoferes);
  }, [db, hoy]);

  const rango = periodo === 'otro' ? { desde: desde ?? hoy, hasta: hasta ?? hoy } : rangoPeriodo(periodo, hoy);
  const errorRango = periodo === 'otro' ? validarRango(rango.desde, rango.hasta, hoy) : null;

  // La vista previa vale solo para el chofer, el período y el turno con que se pidió.
  const clave = `${choferId}|${rango.desde}|${rango.hasta}|${turno}`;
  const vista = !errorRango && resultado?.clave === clave ? resultado.v : null;
  useEffect(() => {
    if (!choferId || errorRango) return;
    let vigente = true;
    void vistaPrevia(db, choferId, rango.desde, rango.hasta, turno).then((v) => vigente && setResultado({ clave, v }));
    return () => {
      vigente = false;
    };
  }, [db, choferId, rango.desde, rango.hasta, turno, errorRango, clave]);

  const chofer = choferes?.find((c) => c.id === choferId) ?? null;
  const vacia = vista && !vista.entregas.length && !vista.descuentos.length && !vista.saldos.length;
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/liquidaciones'));

  async function cerrar() {
    if (!vista || !chofer) return;
    const ok = await confirmar({
      titulo: `¿Cerrar la liquidación de ${chofer.nombre}?`,
      mensaje: `Del ${fechaCorta(rango.desde)} al ${fechaCorta(rango.hasta)}: ${textoSaldoFinal(vista.calculo.saldoFinal)}. Sus entregas y gastos de esas fechas ya no se pueden editar ni volver a liquidar.`,
      icono: 'lock-closed-outline',
      textoAceptar: 'Cerrar liquidación',
    });
    if (!ok) return;
    setCerrando(true);
    try {
      const id = await cerrarLiquidacion(db, chofer.id, rango.desde, rango.hasta, turno, usuario?.nombre ?? '');
      router.replace(`/liquidacion/${id}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo cerrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setCerrando(false);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Liquidar" subtitulo="Cierra el período y entrega el comprobante" onAtras={volver} />}>
      {!choferes ? (
        <Cargando filas={2} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              <Image source={imagenes.ilustraciones.liquidacion} style={{ width: '100%', height: 120 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              <Selector
                etiqueta="Chofer"
                icono="person"
                vacio="Elegir chofer"
                items={choferes.map((c) => ({ id: c.id, texto: c.nombre, detalle: `${textoSaldoFinal(c.saldo)}${c.vehiculos ? ` · ${c.vehiculos}` : ''}`, inicio: <Avatar nombre={c.nombre} /> }))}
                valor={choferId}
                onCambiar={setChoferId}
              />
              <Chips deslizable opciones={PERIODOS.map((p) => ({ valor: p.valor, texto: p.texto }))} valor={periodo} onCambiar={setPeriodo} etiqueta="Período" />
              {periodo === 'otro' ? (
                <View className="flex-row gap-m">
                  <View className="flex-1">
                    <SelectorFecha etiqueta="Desde" valor={desde} onCambiar={setDesde} maximo={hoy} minimo="2000-01-01" />
                  </View>
                  <View className="flex-1">
                    <SelectorFecha etiqueta="Hasta" valor={hasta} onCambiar={setHasta} maximo={hoy} minimo="2000-01-01" />
                  </View>
                </View>
              ) : (
                <Text className="text-[13.5px] text-gris">
                  {rango.desde === rango.hasta ? `Liquidación diaria del ${fechaCorta(rango.desde)}` : `Del ${fechaCorta(rango.desde)} al ${fechaCorta(rango.hasta)}`}
                </Text>
              )}
              {errorRango ? <Text className="text-[13px] font-negrita text-peligro dark:text-peligro-claro">{errorRango}</Text> : null}
              <Chips opciones={TURNOS_LIQUIDACION.map((t) => ({ valor: t.valor, texto: t.texto }))} valor={turno} onCambiar={setTurno} etiqueta="Turno" />
            </Hoja>
          </Aparece>

          {!choferId ? null : !vista ? (
            errorRango ? null : <Cargando filas={2} />
          ) : (
            <>
              {vista.bloqueo ? (
                <Hoja relleno={espacios.l}>
                  <View className="flex-row items-center gap-s">
                    <Ionicons name="lock-closed" size={20} color={pal.aviso} />
                    <Text className="flex-1 text-[14px] font-negrita text-tinta">{vista.bloqueo}</Text>
                  </View>
                </Hoja>
              ) : null}
              {vacia ? (
                <Aviso titulo="Nada para liquidar" mensaje="No hay entregas, gastos ni adelantos sin liquidar en esas fechas." imagen={imagenes.vacios.liquidaciones} />
              ) : (
                <>
                  <Aparece indice={1} className="gap-m">
                    <TituloSeccion titulo="Vista previa" subtitulo={`${chofer?.nombre} · ${formatearMonto(vista.calculo.entregado)} entregado`} />
                    <ResumenLiquidacion calculo={vista.calculo} />
                  </Aparece>
                  {vista.entregas.length ? (
                    <Aparece indice={2} className="gap-m">
                      <TituloSeccion titulo="Entregas del período" subtitulo={`${vista.entregas.length} registros`} />
                      <EntregasLiquidacion entregas={vista.entregas} />
                    </Aparece>
                  ) : null}
                  <BotonDegradado texto="Cerrar liquidación" icono="lock-closed-outline" onPress={cerrar} cargando={cerrando} deshabilitado={!!vista.bloqueo} />
                </>
              )}
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
