import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Interruptor, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { obtenerAsignacion, type Asignacion } from '../src/db/asignaciones';
import { borrarEntrega, guardarEntrega, obtenerEntrega, type Entrega } from '../src/db/entregas';
import { pactadoDe, validarEntrega, type ErroresEntrega } from '../src/lib/entrega';
import { tituloDia } from '../src/lib/fechas';
import { formatearMonto, hoyISO, leerMonto, montoParaCampo } from '../src/lib/format';
import { MENSAJES, nombreTurno } from '../src/lib/flota';
import { imagenes, imagenTipo } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Registrar o corregir la entrega de un chofer en un día (HU-02, RP-02): diferencia al instante. */
export default function RegistrarEntrega() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { usuario, puede } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const params = useLocalSearchParams<{ asignacion: string; fecha?: string }>();
  const hoy = hoyISO();
  const fecha = params.fecha ?? hoy;
  const [a, setA] = useState<Asignacion | null | undefined>(undefined);
  const [previa, setPrevia] = useState<Entrega | null>(null);
  const [libre, setLibre] = useState(false);
  const [entregado, setEntregado] = useState('');
  const [producido, setProducido] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<ErroresEntrega>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      const asig = await obtenerAsignacion(db, Number(params.asignacion));
      const e = asig ? await obtenerEntrega(db, asig.id, fecha) : null;
      setA(asig);
      setPrevia(e);
      if (e) {
        setLibre(!!e.libre);
        setEntregado(e.libre ? '' : montoParaCampo(e.entregado));
        setProducido(e.producido ? montoParaCampo(e.producido) : '');
        setNota(e.nota ?? '');
      }
    })();
  }, [db, params.asignacion, fecha]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/entrega-diaria'));
  if (!a) return <Pantalla encabezado={<EncabezadoApp titulo="Entrega" onAtras={volver} />}>{a === undefined ? <Cargando filas={2} /> : <Aviso titulo="Elige un chofer del día" mensaje="Esta asignación ya no existe. Abre la entrega del día y toca al chofer." imagen={imagenes.vacios.entregas} accion="Ir a la entrega del día" iconoAccion="calendar" onAccion={() => router.replace('/entrega-diaria')} />}</Pantalla>;

  const bloqueada = !!previa?.liquidacion_id;
  const porcentaje = a.modalidad === 'porcentaje';
  const prod = producido.trim() ? leerMonto(producido) : null;
  const pactado = pactadoDe(a, Number.isFinite(prod) ? prod : null);
  const ent = entregado.trim() ? leerMonto(entregado) : null;
  const dif = ent != null && Number.isFinite(ent) ? Math.round((ent - pactado) * 100) / 100 : null;

  async function guardar() {
    if (!a) return;
    const r = validarEntrega({ libre, entregado, producido }, a);
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    setGuardando(true);
    try {
      await guardarEntrega(db, { asignacion_id: a.id, fecha, pactado: r.pactado, entregado: r.entregado, producido: r.producido, libre, nota: nota || null, usuario: usuario?.nombre ?? '' }, hoy);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!previa) return;
    if (!(await confirmar({ titulo: '¿Borrar esta entrega?', mensaje: '¿Seguro que quieres borrarla? Esta acción no se puede deshacer. El día vuelve a quedar pendiente.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    try {
      await borrarEntrega(db, previa.id);
      toast({ texto: 'Entrega borrada', icono: 'trash' });
      volver();
    } catch (e) {
      void avisar({ titulo: 'No se pudo borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  const tonoDif = dif == null || libre ? pal.gris : dif < 0 ? pal.deuda : pal.exito;

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={a.chofer} subtitulo={`${tituloDia(fecha, hoy)} · ${a.placa}`} onAtras={volver} />}>
        <Aparece>
          <Hoja relleno={espacios.xl} curva className="gap-m">
            <View className="flex-row items-center gap-m">
              <View className="h-16 w-16 items-center justify-center rounded-tarjeta bg-marca-suave">
                <Image source={imagenTipo(a.tipo)} style={{ width: 56, height: 56 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              </View>
              <View className="flex-1">
                <Text className="font-extra text-[16px] text-tinta">
                  {a.placa} · {nombreTurno(a.turno)}
                </Text>
                <Text className="text-[13px] text-gris">{porcentaje ? `El chofer se queda el ${a.porcentaje_conductor} % de lo producido` : `Cuota diaria ${formatearMonto(a.cuota)}`}</Text>
              </View>
            </View>
            <View className="flex-row items-end justify-between gap-m rounded-campo bg-fondo p-m" accessible accessibilityLiveRegion="polite" accessibilityLabel={libre ? 'Día libre, sin deuda' : `Pactado ${formatearMonto(pactado)}${dif != null ? `, ${dif < 0 ? 'faltan' : 'sobran'} ${formatearMonto(Math.abs(dif))}` : ''}`}>
              <View>
                <Text className="text-[12.5px] text-gris">Pactado</Text>
                <Text className="font-extra text-[22px] text-tinta">{libre ? 'Bs 0,00' : formatearMonto(pactado)}</Text>
              </View>
              <View className="items-end">
                <Text className="text-[12.5px] text-gris">{libre ? 'Día libre' : dif == null ? 'Diferencia' : dif < 0 ? 'Faltante' : dif > 0 ? 'Sobrante' : 'Completa'}</Text>
                <Text className="font-extra text-[22px]" style={{ color: tonoDif }}>
                  {libre ? 'Sin deuda' : dif == null ? '—' : formatearMonto(Math.abs(dif))}
                </Text>
              </View>
            </View>
            {bloqueada ? (
              <View className="flex-row items-center gap-s rounded-campo bg-marca-suave p-m">
                <Ionicons name="lock-closed" size={18} color={pal.acento} />
                <Text className="flex-1 text-[13.5px] font-negrita text-tinta">{MENSAJES.rp05}</Text>
              </View>
            ) : null}
          </Hoja>
        </Aparece>

        {bloqueada ? null : (
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} className="gap-l">
              <TituloSeccion titulo="Lo que entregó" />
              <Interruptor icono="bed" texto="Día libre" detalle="No trabajó: no se le suma deuda" valor={libre} onCambiar={setLibre} />
              {libre ? null : (
                <>
                  {porcentaje ? <Campo etiqueta="Producido del día" icono="speedometer" placeholder="Ej.: 400" value={producido} onChangeText={setProducido} error={errores.producido} keyboardType="decimal-pad" sufijo="Bs" /> : null}
                  <Campo etiqueta="Entregado" icono="cash" placeholder={`Ej.: ${montoParaCampo(pactado || a.cuota)}`} value={entregado} onChangeText={setEntregado} error={errores.entregado} keyboardType="decimal-pad" sufijo="Bs" autoFocus={!previa} />
                  {pactado > 0 ? (
                    <Pulsa onPress={() => setEntregado(montoParaCampo(pactado))} accessibilityLabel="Entregó lo pactado" className="flex-row items-center gap-s self-start rounded-pildora bg-marca-suave px-m py-s">
                      <Ionicons name="checkmark-done" size={16} color={pal.acento} />
                      <Text className="font-extra text-[13.5px] text-acento">Entregó lo pactado</Text>
                    </Pulsa>
                  ) : null}
                </>
              )}
              <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: pagará el faltante el lunes" value={nota} onChangeText={setNota} multiline />
              <BotonDegradado texto={previa ? 'Guardar cambios' : 'Guardar entrega'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
              {previa && puede('registrar') ? <BotonDegradado variante="peligro" texto="Borrar entrega" icono="trash-outline" onPress={borrar} /> : null}
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
