import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useSesion } from '../../auth';
import { colores } from '../../theme';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';

type Item = { clave: string; titulo: string; icono: keyof typeof Ionicons.glyphMap; iconoActivo: keyof typeof Ionicons.glyphMap; ruta: Href };

const INICIO: Item = { clave: 'inicio', titulo: 'Inicio', icono: 'home-outline', iconoActivo: 'home', ruta: '/' };
const CUENTA: Item = { clave: 'ajustes', titulo: 'Cuenta', icono: 'person-circle-outline', iconoActivo: 'person-circle', ruta: '/ajustes' };
/** Dueño y encargado: flota, entrega del día (centro) y deudas. */
const EQUIPO = {
  izquierda: [INICIO, { clave: 'flota', titulo: 'Flota', icono: 'car-sport-outline', iconoActivo: 'car-sport', ruta: '/vehiculos-y-choferes' }] as Item[],
  derecha: [{ clave: 'deudas', titulo: 'Deudas', icono: 'wallet-outline', iconoActivo: 'wallet', ruta: '/deudas-y-adelantos' }, CUENTA] as Item[],
};
/** Chofer: su cuenta, su historial y la ayuda (sin botón central). */
const CHOFER: Item[] = [
  INICIO,
  { clave: 'historial', titulo: 'Historial', icono: 'time-outline', iconoActivo: 'time', ruta: '/historial' },
  { clave: 'ayuda', titulo: 'Ayuda', icono: 'help-circle-outline', iconoActivo: 'help-circle', ruta: '/ayuda' },
  CUENTA,
];

/** Alto de la barra y cuánto sobresale el botón central. */
const ALTO_BARRA = 66;
const SOBRESALE = 26;
export const ALTO_TOTAL_BARRA = ALTO_BARRA + SOBRESALE;

/** Barra inferior oscura con botón central elevado para la entrega del día (como «Pagar» en CrucePass). */
export function BarraInferior({ activa }: { activa: string }) {
  const { puede } = useSesion();
  const equipo = puede('registrar');
  const item = (i: Item) => {
    const esActiva = i.clave === activa;
    return (
      <Pressable
        key={i.clave}
        accessibilityRole="tab"
        accessibilityLabel={i.titulo}
        accessibilityState={{ selected: esActiva }}
        onPress={() => {
          if (!esActiva) router.navigate(i.ruta);
        }}
        className="h-[66px] flex-1 items-center justify-center gap-[3px]"
      >
        <Ionicons name={esActiva ? i.iconoActivo : i.icono} size={24} color={esActiva ? colores.claro : '#D6D3D1'} />
        <Text className={`text-[12px] ${esActiva ? 'font-extra text-marca-claro' : 'font-media text-stone-300'}`} numberOfLines={1}>
          {i.titulo}
        </Text>
      </Pressable>
    );
  };

  return (
    <View className="mx-m h-[92px]" accessibilityRole="tablist">
      <View className="absolute inset-x-0 bottom-0 h-[66px] rounded-[28px] bg-marca-oscuro shadow-barra">
        <FondoDegradado colores={degradados.oscuro} radio={28} direccion="vertical" />
      </View>
      <View className="flex-1 flex-row items-end px-[6px]">
        {equipo ? (
          <>
            {EQUIPO.izquierda.map(item)}
            <Pulsa accessibilityLabel="Entrega del día" onPress={() => router.push('/entrega-diaria')} className="h-[92px] flex-[1.15] items-center justify-end gap-[3px] pb-[9px]">
              <View className="h-[62px] w-[62px] items-center justify-center rounded-pildora border-4 border-fondo bg-marca shadow-flotante">
                <FondoDegradado colores={degradados.icono} radio={31} />
                <Ionicons name="cash" size={28} color={colores.blanco} />
              </View>
              <Text className="font-extra text-[12px] text-marca-claro">Entrega</Text>
            </Pulsa>
            {EQUIPO.derecha.map(item)}
          </>
        ) : (
          CHOFER.map(item)
        )}
      </View>
    </View>
  );
}
