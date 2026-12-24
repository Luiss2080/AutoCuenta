import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarVehiculo, obtenerVehiculo, MENSAJE_PLACA_EXISTE } from '../src/db/vehiculos';
import { TIPOS_VEHICULO, validarAnio, validarPlaca, type TipoVehiculo } from '../src/lib/flota';
import { sumarMeses } from '../src/lib/fechas';
import { hoyISO, montoParaCampo } from '../src/lib/format';
import { validarMonto, validarNombre } from '../src/lib/validacion';
import { useDiseno } from '../src/ui/diseno';
import { imagenTipo } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'placa' | 'modelo' | 'anio' | 'cuota' | 'color' | 'nota', string>>;

/** Alta y edición de un vehículo (HU-01): placa única, tipo, cuota diaria y vencimientos. */
export default function NuevoVehiculo() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const editando = id != null;
  const [cargando, setCargando] = useState(editando);
  const [placa, setPlaca] = useState('');
  const [modelo, setModelo] = useState('');
  const [anio, setAnio] = useState('');
  const [tipo, setTipo] = useState<TipoVehiculo>('taxi');
  const [color, setColor] = useState('');
  const [cuota, setCuota] = useState('');
  const [seguro, setSeguro] = useState<string | null>(null);
  const [revision, setRevision] = useState<string | null>(null);
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    if (id == null) return;
    void obtenerVehiculo(db, id).then((v) => {
      if (v) {
        setPlaca(v.placa);
        setModelo(v.modelo);
        setAnio(v.anio ? String(v.anio) : '');
        setTipo(v.tipo as TipoVehiculo);
        setColor(v.color ?? '');
        setCuota(montoParaCampo(v.cuota));
        setSeguro(v.seguro_vence);
        setRevision(v.revision_vence);
        setNota(v.nota ?? '');
      }
      setCargando(false);
    });
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/vehiculos-y-choferes'));

  async function guardar() {
    const e: Errores = {};
    const ePlaca = validarPlaca(placa);
    if (ePlaca) e.placa = ePlaca;
    const eModelo = validarNombre(modelo, { minimo: 2, maximo: 50 });
    if (eModelo) e.modelo = eModelo;
    const rAnio = validarAnio(anio, new Date().getFullYear());
    if ('error' in rAnio) e.anio = rAnio.error;
    const rCuota = validarMonto(cuota, { maximo: 10000 });
    if ('error' in rCuota) e.cuota = rCuota.error;
    if (color.length > 30) e.color = 'Usa como máximo 30 caracteres';
    if (nota.length > 300) e.nota = 'Usa como máximo 300 caracteres';
    setErrores(e);
    if (Object.keys(e).length || 'error' in rAnio || 'error' in rCuota) return;
    setGuardando(true);
    try {
      const nuevoId = await guardarVehiculo(db, { placa, modelo, anio: rAnio.valor, tipo, color: color || null, cuota: rCuota.valor, seguro_vence: seguro, revision_vence: revision, nota: nota || null }, id);
      await avisar({ titulo: 'Guardado correctamente.', mensaje: editando ? undefined : 'Ahora asígnale un chofer para registrar sus entregas.', tipo: 'exito' });
      if (editando) volver();
      else router.replace(`/detalle/${nuevoId}`);
    } catch (err) {
      if (err instanceof Error && err.message === MENSAJE_PLACA_EXISTE) setErrores({ placa: MENSAJE_PLACA_EXISTE });
      else void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const lejos = sumarMeses(hoyISO(), 60);

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={editando ? 'Editar vehículo' : 'Nuevo vehículo'} subtitulo="Placa, tipo y cuota diaria" onAtras={volver} />}>
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Tipo de vehículo" />
                <View className="flex-row flex-wrap gap-m" accessibilityRole="radiogroup">
                  {TIPOS_VEHICULO.map((t) => (
                    <Pulsa
                      key={t.valor}
                      onPress={() => setTipo(t.valor)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: tipo === t.valor }}
                      accessibilityLabel={t.texto}
                      className={`min-w-[120px] flex-1 items-center gap-xs rounded-tarjeta border-2 p-m ${tipo === t.valor ? 'border-marca bg-marca-suave' : 'border-linea bg-superficie'}`}
                    >
                      <Image source={imagenTipo(t.valor)} style={{ width: 64, height: 64 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                      <Text className={`font-extra text-[14px] ${tipo === t.valor ? 'text-acento' : 'text-tinta'}`}>{t.texto}</Text>
                    </Pulsa>
                  ))}
                </View>
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Placa" icono="id-card" placeholder="Ej.: 2345ABC" value={placa} onChangeText={setPlaca} error={errores.placa} autoCapitalize="characters" ayuda="No se puede repetir." />
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Marca y modelo" icono="car-sport" placeholder="Ej.: Toyota Corolla" value={modelo} onChangeText={setModelo} error={errores.modelo} autoCapitalize="words" />
                  </View>
                </View>
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Año (opcional)" icono="calendar" placeholder="Ej.: 2018" value={anio} onChangeText={setAnio} error={errores.anio} keyboardType="number-pad" maxLength={4} />
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Color (opcional)" icono="color-palette" placeholder="Ej.: Blanco" value={color} onChangeText={setColor} error={errores.color} autoCapitalize="words" />
                  </View>
                </View>
                <Campo
                  etiqueta="Cuota diaria por defecto"
                  icono="cash"
                  placeholder="Ej.: 150"
                  value={cuota}
                  onChangeText={setCuota}
                  error={errores.cuota}
                  keyboardType="decimal-pad"
                  sufijo="Bs"
                  ayuda="Lo que el chofer entrega por día. Puedes cambiarla en cada asignación."
                />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Vencimientos" subtitulo="Te avisamos 30 días antes" />
                <View className={fila}>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Seguro (SOAT) vence" valor={seguro} onCambiar={setSeguro} maximo={lejos} minimo="2000-01-01" opcional />
                  </View>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Revisión técnica vence" valor={revision} onCambiar={setRevision} maximo={lejos} minimo="2000-01-01" opcional />
                  </View>
                </View>
                <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: cambio de aceite cada 5000 km" value={nota} onChangeText={setNota} error={errores.nota} multiline />
                <BotonDegradado texto={editando ? 'Guardar cambios' : 'Guardar vehículo'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
