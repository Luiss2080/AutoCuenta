/** Campo que abre una hoja inferior para elegir un vehículo, un chofer u otra opción de una lista. */
import { View, type ImageSourcePropType } from 'react-native';
import type { ReactNode } from 'react';

import { Text } from '../Texto';
import { OpcionHoja, useDialogos } from '../ui';
import type { Ionicons } from '@expo/vector-icons';

export type ItemSelector = { id: number; texto: string; detalle?: string; imagen?: ImageSourcePropType; inicio?: ReactNode };

type Props = {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  items: ItemSelector[];
  valor: number | null;
  onCambiar: (id: number) => void;
  error?: string;
  /** Texto cuando no hay nada elegido. */
  vacio: string;
  /** Opción extra al principio, por ejemplo «Sin chofer». */
  ninguno?: { texto: string; onPress: () => void };
};

export function Selector({ etiqueta, icono, items, valor, onCambiar, error, vacio, ninguno }: Props) {
  const { opciones } = useDialogos();
  const elegido = items.find((i) => i.id === valor) ?? null;
  function abrir() {
    opciones(etiqueta, [
      ...(ninguno ? [{ icono: 'remove-circle' as const, texto: ninguno.texto, elegida: valor == null, onPress: ninguno.onPress }] : []),
      ...items.map((i) => ({ icono, imagen: i.imagen, inicio: i.inicio, texto: i.texto, detalle: i.detalle, elegida: i.id === valor, onPress: () => onCambiar(i.id) })),
    ]);
  }
  return (
    <View className="gap-xs">
      <Text className="text-[13.5px] font-negrita text-tinta">{etiqueta}</Text>
      <View className={`rounded-campo border-[1.5px] px-s ${error ? 'border-peligro' : 'border-linea'}`}>
        <OpcionHoja icono={icono} imagen={elegido?.imagen} inicio={elegido?.inicio} texto={elegido?.texto ?? (valor == null && ninguno ? ninguno.texto : vacio)} detalle={elegido?.detalle ?? 'Toca para elegir'} onPress={abrir} />
      </View>
      {error ? <Text className="text-[13px] font-negrita text-peligro dark:text-peligro-claro">{error}</Text> : null}
    </View>
  );
}
