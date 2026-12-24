import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Selector } from '../src/components/flota/Selector';
import { Aparece, Avatar, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { asignacionesVigentes } from '../src/db/asignaciones';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { borrarGasto, guardarGasto, obtenerGasto, revisarGasto, type DatosGasto, type Gasto } from '../src/db/gastos';
import { listarVehiculos, type VehiculoResumen } from '../src/db/vehiculos';
import { hoyISO, montoParaCampo } from '../src/lib/format';
import { QUIEN_ASUME } from '../src/lib/gastos';
import { validarMonto } from '../src/lib/validacion';
import { CATEGORIAS, type Categoria } from '../src/ui/categorias';
import { imagenCategoria, imagenTipo } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'vehiculo' | 'chofer' | 'monto' | 'nota' | 'comprobante', string>>;

/** Registrar o corregir un gasto del vehículo (HU-03, RP-03): categoría, quién lo asume y comprobante. */
export default function RegistrarGasto() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { usuario, puede } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const params = useLocalSearchParams<{ id?: string; vehiculo?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const hoy = hoyISO();
  const [vehiculos, setVehiculos] = useState<VehiculoResumen[] | null>(null);
  const [choferes, setChoferes] = useState<ChoferResumen[]>([]);
  const [previo, setPrevio] = useState<Gasto | null>(null);
  const [vehiculoId, setVehiculoId] = useState<number | null>(params.vehiculo ? Number(params.vehiculo) : null);
  const [categoria, setCategoria] = useState<Categoria>('combustible');
  const [monto, setMonto] = useState('');
  const [asume, setAsume] = useState<0 | 1>(0);
  const [choferId, setChoferId] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string | null>(hoy);
  const [comprobante, setComprobante] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      const [v, c, g] = await Promise.all([listarVehiculos(db, hoy, `${hoy.slice(0, 7)}-01`), listarChoferes(db, hoy), id ? obtenerGasto(db, id) : null]);
      setVehiculos(v);
      setChoferes(c);
      if (g) {
        setPrevio(g);
        setVehiculoId(g.vehiculo_id);
        setCategoria(g.categoria as Categoria);
        setMonto(montoParaCampo(g.monto));
        setAsume(g.a_cargo_conductor ? 1 : 0);
        setChoferId(g.conductor_id);
        setFecha(g.fecha);
        setComprobante(g.comprobante ?? '');
        setNota(g.nota ?? '');
      }
    })();
  }, [db, hoy, id]);

  // Al elegir el vehículo se propone su chofer vigente.
  async function elegirVehiculo(v: number) {
    setVehiculoId(v);
    if (choferId) return;
    const vigentes = (await asignacionesVigentes(db, fecha ?? hoy)).filter((a) => a.vehiculo_id === v);
    if (vigentes.length === 1) setChoferId(vigentes[0].conductor_id);
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/gastos'));
  const bloqueado = !!previo?.liquidacion_id;

  async function guardar() {
    const e: Errores = {};
    if (!vehiculoId) e.vehiculo = 'Elige el vehículo';
    const r = validarMonto(monto, { maximo: 100000 });
    if ('error' in r) e.monto = r.error;
    if (asume && !choferId) e.chofer = 'Elige qué chofer asume el gasto';
    if (nota.length > 200) e.nota = 'Usa como máximo 200 caracteres';
    if (comprobante.length > 30) e.comprobante = 'Usa como máximo 30 caracteres';
    setErrores(e);
    if (Object.keys(e).length || 'error' in r) return;
    const d: DatosGasto = { vehiculo_id: vehiculoId!, conductor_id: choferId, categoria, monto: r.valor, a_cargo_conductor: asume === 1, nota: nota || null, comprobante: comprobante || null, fecha: fecha ?? hoy, usuario: usuario?.nombre ?? '' };
    const revision = await revisarGasto(db, d, id);
    if (revision.tipo === 'bloquear') return setErrores({ comprobante: revision.mensaje });
    if (revision.tipo === 'confirmar' && !(await confirmar({ titulo: '¿Gasto repetido?', mensaje: revision.mensaje, icono: 'copy-outline', textoAceptar: 'Guardar igual' }))) return;
    setGuardando(true);
    try {
      await guardarGasto(db, d, id);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch (err) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!id || !(await confirmar({ titulo: '¿Borrar este gasto?', mensaje: '¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    try {
      await borrarGasto(db, id);
      toast({ texto: 'Gasto borrado', icono: 'trash' });
      volver();
    } catch (err) {
      void avisar({ titulo: 'No se pudo borrar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={id ? 'Gasto' : 'Nuevo gasto'} subtitulo="Combustible, repuestos, lavado y más" onAtras={volver} />}>
        {!vehiculos ? (
          <Cargando filas={2} />
        ) : (
          <>
            {bloqueado ? (
              <Hoja relleno={espacios.l}>
                <View className="flex-row items-center gap-s">
                  <Ionicons name="lock-closed" size={18} color={pal.acento} />
                  <Text className="flex-1 text-[13.5px] font-negrita text-tinta">Este gasto ya está en una liquidación cerrada: no se puede modificar.</Text>
                </View>
              </Hoja>
            ) : null}
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Categoría" />
                <View className="flex-row flex-wrap gap-s" accessibilityRole="radiogroup">
                  {CATEGORIAS.map((c) => (
                    <Pulsa
                      key={c.valor}
                      onPress={() => setCategoria(c.valor)}
                      disabled={bloqueado}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: categoria === c.valor }}
                      accessibilityLabel={c.texto}
                      className={`w-[31.5%] items-center gap-[2px] rounded-tarjeta border-2 p-s ${categoria === c.valor ? 'border-marca bg-marca-suave' : 'border-linea bg-superficie'}`}
                    >
                      <Image source={imagenCategoria(c.valor)} style={{ width: 44, height: 44 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                      <Text className={`text-center text-[11.5px] font-extra ${categoria === c.valor ? 'text-acento' : 'text-tinta'}`} numberOfLines={2}>
                        {c.texto}
                      </Text>
                    </Pulsa>
                  ))}
                </View>
                <Selector
                  etiqueta="Vehículo"
                  icono="car-sport"
                  vacio="Elegir vehículo"
                  items={vehiculos.filter((v) => v.activo || v.id === vehiculoId).map((v) => ({ id: v.id, texto: `${v.placa} · ${v.modelo}`, detalle: v.choferes ?? 'Sin chofer', imagen: imagenTipo(v.tipo) }))}
                  valor={vehiculoId}
                  onCambiar={(v) => void elegirVehiculo(v)}
                  error={errores.vehiculo}
                />
                <Campo etiqueta="Monto" icono="cash" placeholder="Ej.: 80" value={monto} onChangeText={setMonto} error={errores.monto} keyboardType="decimal-pad" sufijo="Bs" editable={!bloqueado} />
                <SelectorFecha etiqueta="Fecha" valor={fecha} onCambiar={setFecha} maximo={hoy} minimo="2000-01-01" />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Quién lo asume" subtitulo={QUIEN_ASUME[asume].ayuda} />
                <Chips opciones={QUIEN_ASUME.map((q) => ({ valor: q.valor, texto: q.texto, icono: q.valor ? ('person' as const) : ('briefcase' as const) }))} valor={asume} onCambiar={(v) => setAsume(v as 0 | 1)} etiqueta="Quién lo asume" />
                <Selector
                  etiqueta={asume ? 'Chofer que lo asume' : 'Chofer (opcional)'}
                  icono="person"
                  vacio="Elegir chofer"
                  items={choferes.filter((c) => c.activo || c.id === choferId).map((c) => ({ id: c.id, texto: c.nombre, detalle: c.vehiculos ?? undefined, inicio: <Avatar nombre={c.nombre} /> }))}
                  valor={choferId}
                  onCambiar={setChoferId}
                  ninguno={asume ? undefined : { texto: 'Sin chofer', onPress: () => setChoferId(null) }}
                  error={errores.chofer}
                />
                <Campo etiqueta="N.º de comprobante (opcional)" icono="receipt" placeholder="Ej.: F-001234" value={comprobante} onChangeText={setComprobante} error={errores.comprobante} autoCapitalize="characters" ayuda="Si se repite en el mismo vehículo, no se guarda." />
                <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: cambio de aceite y filtro" value={nota} onChangeText={setNota} error={errores.nota} multiline />
                {bloqueado ? null : <BotonDegradado texto={id ? 'Guardar cambios' : 'Guardar gasto'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
                {id && !bloqueado && puede('registrar') ? <BotonDegradado variante="peligro" texto="Borrar gasto" icono="trash-outline" onPress={borrar} /> : null}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
