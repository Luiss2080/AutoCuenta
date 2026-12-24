import '../global.css';
import '../src/ui/interop';
import { useAbrirDesdeAviso } from '../src/ui/notificaciones';

import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '../src/auth';
import { DialogosProvider } from '../src/components/ui';
import { archivoFlota, DB_CUENTAS } from '../src/db';
import { prepararCuentas, prepararFlota } from '../src/db/preparar';
import { colores } from '../src/theme';
import { PreferenciasProvider } from '../src/ui/preferencias';
import { usePaleta } from '../src/ui/paleta';

function Cargando() {
  return (
    <View className="flex-1 items-center justify-center bg-fondo">
      <ActivityIndicator size="large" color={colores.primario} />
    </View>
  );
}

/**
 * Navegación con rutas protegidas: sin sesión solo se ve el acceso; el chofer solo ve su cuenta;
 * la ganancia, los usuarios y el respaldo son del dueño.
 */
function Raiz() {
  const { cargando, usuario, puede, flotaNueva } = useSesion();
  useAbrirDesdeAviso(!!usuario);
  const pal = usePaleta();
  const flota = usuario?.flota ?? null;
  // onInit estable: si cambiara en cada render, SQLiteProvider cerraría y reabriría la base y
  // volvería a montar la navegación (al guardar el perfil o una preferencia volvías al Inicio).
  // flotaNueva se fija una sola vez al crear la flota, antes de entrar.
  const alAbrirFlota = useCallback((db: SQLiteDatabase) => prepararFlota(db, flota ?? '', flotaNueva), [flota, flotaNueva]);
  if (cargando) return <Cargando />;

  const pila = (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: pal.fondo } }}>
      <Stack.Protected guard={!!usuario}>
        <Stack.Screen name="index" />
        <Stack.Screen name="ajustes" />
        <Stack.Screen name="historial" />
        <Stack.Screen name="preferencias" />
        <Stack.Screen name="ayuda" />
        <Stack.Screen name="reclamos" />
        <Stack.Screen name="acerca" />
        <Stack.Screen name="liquidacion/[id]" />
        <Stack.Protected guard={puede('ver_flota')}>
          <Stack.Screen name="vehiculos-y-choferes" />
          <Stack.Screen name="detalle/[id]" />
          <Stack.Screen name="chofer/[id]" />
          <Stack.Screen name="entrega-diaria" />
          <Stack.Screen name="gastos" />
          <Stack.Screen name="deudas-y-adelantos" />
          <Stack.Screen name="liquidaciones" />
          <Stack.Screen name="avisos" />
          <Stack.Screen name="estadisticas" />
        </Stack.Protected>
        <Stack.Protected guard={puede('registrar')}>
          <Stack.Screen name="entrega" />
          <Stack.Screen name="gasto" />
          <Stack.Screen name="saldo" />
          <Stack.Screen name="comprobante-liquidacion" />
        </Stack.Protected>
        <Stack.Protected guard={puede('flota')}>
          <Stack.Screen name="nuevo" />
          <Stack.Screen name="chofer" />
          <Stack.Screen name="asignar" />
        </Stack.Protected>
        <Stack.Protected guard={puede('ver_ganancia')}>
          <Stack.Screen name="ganancia-vehiculo" />
          <Stack.Screen name="usuarios" />
          <Stack.Screen name="respaldo" />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
      </Stack.Protected>
    </Stack>
  );

  if (!usuario) return pila;
  const archivo = archivoFlota(usuario.flota);
  // Cada flota tiene su base: al cambiar de cuenta se abre la que corresponde.
  return (
    <SQLiteProvider key={archivo} databaseName={archivo} onInit={alAbrirFlota}>
      {pila}
    </SQLiteProvider>
  );
}

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  // Si las fuentes fallan, se sigue con la del sistema en vez de bloquear la app.
  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SQLiteProvider databaseName={DB_CUENTAS} onInit={prepararCuentas}>
      <PreferenciasProvider>
        <DialogosProvider>
          <SesionProvider>
            <StatusBar style="light" />
            <Raiz />
          </SesionProvider>
        </DialogosProvider>
      </PreferenciasProvider>
    </SQLiteProvider>
  );
}
