import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Registro de un dueño nuevo: crea su flota vacía y entra. */
export default function Registro() {
  const { registrar } = useSesion();
  const { esTablet } = useDiseno();
  // En tablet los campos van de a dos por fila.
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';
  const [nombre, setNombre] = useState('');
  const [flota, setFlota] = useState('');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [repetir, setRepetir] = useState('');
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (clave && repetir !== clave) return setErrores({ repetir: 'Las contraseñas no coinciden' });
    setEnviando(true);
    const r = await registrar({ nombre, flota, usuario, clave });
    setEnviando(false);
    if (!r.ok) setErrores({ [r.campo ?? 'general']: r.error });
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Crear flota" subtitulo="Las cuentas de tus vehículos, en el teléfono" onAtras={() => router.back()} />}>
        <Aparece>
          <Hoja relleno={espacios.xl} className="gap-l">
            <Image source={imagenes.ilustraciones.flota} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <TituloSeccion titulo="Tus datos" subtitulo="Después puedes crear cuentas para tu encargado y tus choferes" />
            <View className={fila}>
              <View className={celda}>
                <Campo etiqueta="Tu nombre" icono="person" placeholder="Ej.: Marco Antelo" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" />
              </View>
              <View className={celda}>
                <Campo
                  etiqueta="Nombre de la flota"
                  icono="car-sport"
                  placeholder="Ej.: Flota Antelo"
                  value={flota}
                  onChangeText={setFlota}
                  error={errores.flota}
                  autoCapitalize="words"
                  ayuda="Aparece en las liquidaciones y reportes."
                />
              </View>
            </View>
            <Campo
              etiqueta="Usuario"
              icono="at"
              placeholder="Ej.: marco"
              value={usuario}
              onChangeText={setUsuario}
              error={errores.usuario}
              autoCapitalize="none"
              ayuda="Sin espacios ni tildes. Lo usas para entrar."
            />
            <View className={fila}>
              <View className={celda}>
                <Campo etiqueta="Contraseña" icono="lock-closed" placeholder="Mínimo 6 caracteres" secreto value={clave} onChangeText={setClave} error={errores.clave} />
              </View>
              <View className={celda}>
                <Campo
                  etiqueta="Repetir contraseña"
                  icono="shield-checkmark"
                  placeholder="Escríbela de nuevo"
                  secreto
                  value={repetir}
                  onChangeText={setRepetir}
                  error={errores.repetir}
                  onSubmitEditing={enviar}
                />
              </View>
            </View>
            {errores.general ? <Text className="text-peligro dark:text-peligro-claro font-negrita">{errores.general}</Text> : null}
            <BotonDegradado texto="Crear flota y entrar" icono="car-sport-outline" onPress={enviar} cargando={enviando} />
            <View className="items-center">
              <Text className="text-gris text-[12.5px] text-center">La cuenta y los datos de la flota quedan solo en este teléfono. Haz respaldos desde Cuenta.</Text>
            </View>
          </Hoja>
        </Aparece>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
