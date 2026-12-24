import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Selector } from '../src/components/flota/Selector';
import { Aparece, Avatar, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { asignar, choquesDeVehiculo, type NuevaAsignacion } from '../src/db/asignaciones';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { listarVehiculos, type VehiculoResumen } from '../src/db/vehiculos';
import { sumarDias } from '../src/lib/fechas';
import { formatearMonto, hoyISO, leerMonto, montoParaCampo } from '../src/lib/format';
import { MENSAJES, TURNOS, nombreTurno, validarPorcentaje, type Modalidad, type Turno } from '../src/lib/flota';
import { validarMonto } from '../src/lib/validacion';
import { imagenTipo } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Asignar un chofer a un vehículo por turno (RP-01): si el turno está ocupado, ofrece reemplazar. */
export default function Asignar() {
  const db = useSQLiteContext();
  const { avisar, confirmar } = useDialogos();
  const params = useLocalSearchParams<{ vehiculo?: string; chofer?: string }>();
  const [vehiculos, setVehiculos] = useState<VehiculoResumen[] | null>(null);
  const [choferes, setChoferes] = useState<ChoferResumen[] | null>(null);
  const vehiculoInicial = params.vehiculo ? Number(params.vehiculo) : null;
  const [vehiculoId, setVehiculoId] = useState<number | null>(vehiculoInicial);
  const [choferId, setChoferId] = useState<number | null>(params.chofer ? Number(params.chofer) : null);
  const [turno, setTurno] = useState<Turno>('completo');
  const [modalidad, setModalidad] = useState<Modalidad>('cuota');
  const [cuota, setCuota] = useState('');
  const [porcentaje, setPorcentaje] = useState('');
  const [desde, setDesde] = useState<string | null>(hoyISO());
  const [error, setError] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);
  const hoy = hoyISO();

  useEffect(() => {
    void Promise.all([listarVehiculos(db, hoy, `${hoy.slice(0, 7)}-01`), listarChoferes(db, hoy)]).then(([v, c]) => {
      setVehiculos(v.filter((x) => x.activo));
      // Si se llega desde la ficha del vehículo, se propone su cuota.
      const elegido = v.find((x) => x.id === vehiculoInicial);
      if (elegido) setCuota((c) => c || montoParaCampo(elegido.cuota));
      setChoferes(c.filter((x) => x.activo));
    });
  }, [db, hoy, vehiculoInicial]);

  const vehiculo = vehiculos?.find((v) => v.id === vehiculoId) ?? null;
  const chofer = choferes?.find((c) => c.id === choferId) ?? null;


  const volver = () => (router.canGoBack() ? router.back() : router.replace('/vehiculos-y-choferes'));

  async function guardar() {
    const e: Record<string, string | undefined> = {};
    if (!vehiculoId) e.vehiculo = 'Elige el vehículo';
    if (!choferId) e.chofer = 'Elige el chofer';
    if (!desde) e.desde = 'Elige desde cuándo';
    const rCuota = modalidad === 'cuota' ? validarMonto(cuota, { maximo: 10000 }) : { valor: 0 };
    if ('error' in rCuota) e.cuota = rCuota.error;
    const rPorc = modalidad === 'porcentaje' ? validarPorcentaje(porcentaje) : { valor: 0 };
    if ('error' in rPorc) e.porcentaje = rPorc.error;
    setError(e);
    if (Object.values(e).some(Boolean) || 'error' in rCuota || 'error' in rPorc) return;
    const n: NuevaAsignacion = { vehiculo_id: vehiculoId!, conductor_id: choferId!, turno, modalidad, cuota: rCuota.valor, porcentaje: rPorc.valor, desde: desde! };
    let reemplazar = false;
    const choques = await choquesDeVehiculo(db, n);
    if (choques.length) {
      reemplazar = await confirmar({
        titulo: 'Turno ocupado',
        mensaje: `${MENSAJES.rp01} ${choques.map((a) => `${a.chofer} (${nombreTurno(a.turno)})`).join(', ')} maneja ${vehiculo?.placa} en ese turno. ¿Terminar su asignación el ${sumarDias(desde!, -1)} y asignar a ${chofer?.nombre}?`,
        icono: 'swap-horizontal-outline',
        textoAceptar: 'Reemplazar',
      });
      if (!reemplazar) return;
    }
    setGuardando(true);
    try {
      await asignar(db, n, reemplazar);
      await avisar({ titulo: 'Guardado correctamente.', mensaje: `${chofer?.nombre} maneja ${vehiculo?.placa} en el ${nombreTurno(turno).toLowerCase()}.`, tipo: 'exito' });
      volver();
    } catch (err) {
      void avisar({ titulo: 'No se pudo asignar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const pactoTexto =
    modalidad === 'porcentaje'
      ? porcentaje
        ? `De cada Bs 100 producidos, el chofer se queda Bs ${porcentaje.replace(',', '.')} y entrega el resto.`
        : 'Escribe qué porcentaje de lo producido se queda el chofer.'
      : cuota
        ? `Entrega ${formatearMonto(leerMonto(cuota))} por cada día trabajado. Los días libres no generan deuda.`
        : 'Lo que el chofer entrega por día.';

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Asignar chofer" subtitulo="Un chofer por vehículo y turno" onAtras={volver} />}>
        {!vehiculos || !choferes ? (
          <Cargando filas={2} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-m">
                <TituloSeccion titulo="Quién y qué" />
                <Selector
                  etiqueta="Vehículo"
                  icono="car-sport"
                  vacio="Elegir vehículo"
                  items={vehiculos.map((v) => ({ id: v.id, texto: `${v.placa} · ${v.modelo}`, detalle: v.choferes ?? 'Sin chofer', imagen: imagenTipo(v.tipo) }))}
                  valor={vehiculoId}
                  onCambiar={(id) => {
                    setVehiculoId(id);
                    const v = vehiculos.find((x) => x.id === id);
                    if (v) setCuota(montoParaCampo(v.cuota));
                  }}
                  error={error.vehiculo}
                />
                <Selector
                  etiqueta="Chofer"
                  icono="person"
                  vacio="Elegir chofer"
                  items={choferes.map((c) => ({ id: c.id, texto: c.nombre, detalle: c.vehiculos ?? 'Sin vehículo', inicio: <Avatar nombre={c.nombre} /> }))}
                  valor={choferId}
                  onCambiar={setChoferId}
                  error={error.chofer}
                />
                {choferes.length === 0 ? <BotonDegradado variante="contorno" texto="Crear chofer" icono="person-add-outline" onPress={() => router.push({ pathname: '/chofer', params: vehiculoId ? { vehiculo: String(vehiculoId) } : {} })} /> : null}
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Turno y pacto" subtitulo="El día completo ocupa los dos turnos" />
                <Chips opciones={TURNOS.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} valor={turno} onCambiar={setTurno} etiqueta="Turno" />
                <Chips
                  opciones={[
                    { valor: 'cuota', texto: 'Cuota fija', icono: 'cash' },
                    { valor: 'porcentaje', texto: 'Porcentaje', icono: 'pie-chart' },
                  ]}
                  valor={modalidad}
                  onCambiar={setModalidad}
                  etiqueta="Cómo entrega"
                />
                {modalidad === 'cuota' ? (
                  <Campo etiqueta="Cuota por día" icono="cash" placeholder="Ej.: 150" value={cuota} onChangeText={setCuota} error={error.cuota} keyboardType="decimal-pad" sufijo="Bs" />
                ) : (
                  <Campo etiqueta="Porcentaje del chofer" icono="pie-chart" placeholder="Ej.: 40" value={porcentaje} onChangeText={setPorcentaje} error={error.porcentaje} keyboardType="decimal-pad" sufijo="%" />
                )}
                <Text className="text-[13px] leading-[19px] text-gris">{pactoTexto}</Text>
                <SelectorFecha etiqueta="Desde" valor={desde} onCambiar={setDesde} maximo={sumarDias(hoy, 30)} minimo="2000-01-01" />
                {error.desde ? <Text className="text-[13px] font-negrita text-peligro dark:text-peligro-claro">{error.desde}</Text> : null}
                <View />
                <BotonDegradado texto="Asignar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
