import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarChofer, MENSAJE_CHOFER_EXISTE, obtenerChofer } from '../src/db/choferes';
import { validarTelefono } from '../src/lib/telefono';
import { validarNombre } from '../src/lib/validacion';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'telefono' | 'documento' | 'nota', string>>;

/** Alta y edición de un chofer (HU-01): nombre único, celular para WhatsApp y documento. */
export default function ChoferFormulario() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const params = useLocalSearchParams<{ id?: string; vehiculo?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const editando = id != null;
  const [cargando, setCargando] = useState(editando);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [documento, setDocumento] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    if (id == null) return;
    void obtenerChofer(db, id).then((c) => {
      if (c) {
        setNombre(c.nombre);
        setTelefono(c.telefono ?? '');
        setDocumento(c.documento ?? '');
        setNota(c.nota ?? '');
      }
      setCargando(false);
    });
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/vehiculos-y-choferes', params: { pestana: 'choferes' } }));

  async function guardar() {
    const e: Errores = {};
    const eNombre = validarNombre(nombre, { minimo: 3, maximo: 60 });
    if (eNombre) e.nombre = eNombre;
    if (telefono.trim()) {
      const eTel = validarTelefono(telefono);
      if (eTel) e.telefono = eTel;
    }
    if (documento.length > 20) e.documento = 'Usa como máximo 20 caracteres';
    if (nota.length > 300) e.nota = 'Usa como máximo 300 caracteres';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const nuevoId = await guardarChofer(db, { nombre, telefono: telefono.trim() || null, documento: documento.trim() || null, nota: nota.trim() || null }, id);
      await avisar({ titulo: 'Guardado correctamente.', mensaje: editando ? undefined : 'Ahora asígnalo a un vehículo y a un turno.', tipo: 'exito' });
      if (editando) volver();
      else if (params.vehiculo) router.replace({ pathname: '/asignar', params: { vehiculo: params.vehiculo, chofer: String(nuevoId) } });
      else router.replace(`/chofer/${nuevoId}`);
    } catch (err) {
      if (err instanceof Error && err.message === MENSAJE_CHOFER_EXISTE) setErrores({ nombre: MENSAJE_CHOFER_EXISTE });
      else void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={editando ? 'Editar chofer' : 'Nuevo chofer'} subtitulo="Datos de contacto" onAtras={volver} />}>
        {cargando ? (
          <Cargando filas={2} />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              {editando ? null : <Image source={imagenes.vacios.choferes} style={{ width: '100%', height: 130 }} resizeMode="contain" accessibilityIgnoresInvertColors />}
              <TituloSeccion titulo="Datos del chofer" subtitulo="Solo lo necesario para las cuentas" />
              <Campo etiqueta="Nombre completo" icono="person" placeholder="Ej.: Juan Quispe" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" />
              <View className={fila}>
                <View className={celda}>
                  <Campo
                    etiqueta="Celular (opcional)"
                    icono="call"
                    placeholder="Ej.: 71234567"
                    value={telefono}
                    onChangeText={setTelefono}
                    error={errores.telefono}
                    keyboardType="phone-pad"
                    ayuda="Para mandarle su liquidación por WhatsApp."
                  />
                </View>
                <View className={celda}>
                  <Campo etiqueta="Carnet o licencia (opcional)" icono="card" placeholder="Ej.: 6543210 SC" value={documento} onChangeText={setDocumento} error={errores.documento} autoCapitalize="characters" />
                </View>
              </View>
              <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: prefiere el turno noche" value={nota} onChangeText={setNota} error={errores.nota} multiline />
              <BotonDegradado texto={editando ? 'Guardar cambios' : 'Guardar chofer'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
