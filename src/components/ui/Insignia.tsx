import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';

const CLAROS = {
  marca: { fondo: colores.suave, borde: colores.claro, texto: colores.secundario },
  exito: { fondo: '#DCFCE7', borde: '#BBF7D0', texto: '#15803D' },
  peligro: { fondo: '#FEE2E2', borde: '#FECACA', texto: '#B91C1C' },
  neutro: { fondo: '#F5F5F4', borde: '#E7E5E4', texto: '#57534E' },
  deuda: { fondo: '#FFEDD5', borde: '#FED7AA', texto: '#C2410C' },
  aviso: { fondo: '#FEF3C7', borde: '#FDE68A', texto: '#B45309' },
  oscuro: { fondo: colores.oscuro, borde: colores.oscuro, texto: colores.blanco },
} as const;

/** En oscuro: fondo apagado del mismo tono y texto claro. */
const OSCUROS: Record<keyof typeof CLAROS, { fondo: string; borde: string; texto: string }> = {
  marca: { fondo: '#3D2E08', borde: '#854D0E', texto: '#FDE047' },
  exito: { fondo: '#0F3A24', borde: '#166534', texto: '#86EFAC' },
  peligro: { fondo: '#4A1A1A', borde: '#991B1B', texto: '#FCA5A5' },
  neutro: { fondo: '#292524', borde: '#44403C', texto: '#D6D3D1' },
  deuda: { fondo: '#43260F', borde: '#9A3412', texto: '#FDBA74' },
  aviso: { fondo: '#422F0A', borde: '#92400E', texto: '#FCD34D' },
  oscuro: { fondo: '#A16207', borde: '#A16207', texto: '#FFFFFF' },
};

type Props = { texto: string; tono?: keyof typeof CLAROS; icono?: keyof typeof Ionicons.glyphMap };

/** Etiqueta en píldora para estados (Al día, Debe, Pendiente, Confirmado…). */
export function Insignia({ texto, tono = 'marca', icono }: Props) {
  const { oscuro } = usePaleta();
  const t = (oscuro ? OSCUROS : CLAROS)[tono];
  return (
    <View className="flex-row items-center gap-[4px] px-[10px] py-[4px] rounded-pildora border self-start" style={{ backgroundColor: t.fondo, borderColor: t.borde }}>
      {icono ? <Ionicons name={icono} size={13} color={t.texto} /> : null}
      <Text className="text-[12px] font-extra" style={{ color: t.texto }} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}
