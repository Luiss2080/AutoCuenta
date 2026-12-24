import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Acordeon, Aparece, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { ESLOGAN, NOMBRE } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const SECCIONES = [
  {
    titulo: 'Términos de uso',
    texto:
      'AutoCuenta te ayuda a llevar las entregas, gastos, deudas y liquidaciones de tus vehículos y choferes. Tú eres responsable de los datos que cargas y de pedir a tus choferes permiso para guardar su nombre, documento y teléfono. Los comprobantes son internos, sin valor fiscal. La app se entrega tal cual, con licencia MIT, sin garantías: guarda respaldos con frecuencia.',
  },
  {
    titulo: 'Privacidad',
    texto:
      'Todo se guarda solo en este teléfono, en una base de datos local. AutoCuenta no tiene servidor, no manda tus datos a ningún lado y no usa publicidad ni seguimiento. Los mensajes de WhatsApp y los archivos que compartes salen solo cuando tú los envías.',
  },
  {
    titulo: 'Datos de tus choferes',
    texto: 'Guarda solo lo necesario para las cuentas: nombre, celular y documento. Si un chofer te pide borrar sus datos, hazlo desde su ficha con «Borrar chofer»: se borran también sus entregas, adelantos y liquidaciones.',
  },
  {
    titulo: 'Contraseñas',
    texto: 'Las contraseñas se guardan cifradas con sal en el teléfono. Nadie, ni siquiera el dueño, puede verlas: solo cambiarlas.',
  },
];

/** Acerca de: versión, términos, privacidad y licencia. */
export default function Acerca() {
  const [abierta, setAbierta] = useState<number | null>(null);
  const version = Constants.expoConfig?.version ?? '';
  const encabezado = <EncabezadoApp titulo="Acerca de" subtitulo="Términos, privacidad y versión" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="items-center gap-s">
          {/* Image en web necesita medidas en style. */}
          <Image source={imagenes.logo} style={{ width: 84, height: 84, borderRadius: 22 }} accessibilityIgnoresInvertColors />
          <Text className="font-extra text-[22px] text-tinta">{NOMBRE}</Text>
          <Text className="text-[14px] text-gris">{ESLOGAN}</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-xs">
          <FilaDato etiqueta="Versión" valor={version} />
          <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
          <FilaDato etiqueta="Licencia" valor="MIT" />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Términos y privacidad" />
          {SECCIONES.map((s, i) => (
            <View key={s.titulo}>
              {i > 0 ? <View className="h-px bg-linea" /> : null}
              <Acordeon pregunta={s.titulo} respuesta={s.texto} abierto={abierta === i} onAlternar={() => setAbierta(abierta === i ? null : i)} />
            </View>
          ))}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
