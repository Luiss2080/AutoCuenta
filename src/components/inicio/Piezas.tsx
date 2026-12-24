/** Piezas del Inicio: accesos rápidos, vehículos favoritos y datos chicos del resumen. */
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Image, ScrollView, View } from 'react-native';

import type { VehiculoResumen } from '../../db/vehiculos';
import { montoCorto } from '../../lib/format';
import { imagenes, imagenTipo } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { AccesoRapido, Aparece, Hoja, IconoMarca, Pulsa } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloDueno?: boolean };

/** Los mismos accesos en celular (deslizables) y en tablet (en grilla). */
const ACCESOS: Acceso[] = [
  { icono: 'cash', titulo: 'Entrega', detalle: 'carga del día', ruta: '/entrega-diaria' },
  { icono: 'receipt', titulo: 'Gasto', detalle: 'del vehículo', ruta: '/gasto' },
  { icono: 'wallet', titulo: 'Adelanto', detalle: 'o pago', ruta: '/saldo' },
  { icono: 'document-attach', titulo: 'Liquidar', detalle: 'con PDF', ruta: '/comprobante-liquidacion' },
  { icono: 'trophy', titulo: 'Ganancia', detalle: 'por vehículo', ruta: '/ganancia-vehiculo', soloDueno: true },
  { icono: 'stats-chart', titulo: 'Estadísticas', detalle: 'gráficos', ruta: '/estadisticas' },
  { icono: 'time', titulo: 'Historial', detalle: 'con filtros', ruta: '/historial' },
];

export function AccesosInicio({ dueno, esTablet }: { dueno: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => dueno || !a.soloDueno);
  if (esTablet) {
    return (
      <View className="flex-row flex-wrap gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="min-w-[120px] flex-1">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[118px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

/** Fila de vehículos favoritos (o la explicación de cómo marcarlos). */
export function FavoritosInicio({ favoritos, oculto }: { favoritos: VehiculoResumen[]; oculto: boolean }) {
  if (favoritos.length === 0) {
    return (
      <Hoja relleno={espacios.l}>
        <View className="flex-row items-center gap-m">
          <Image source={imagenes.vacios.favoritos} style={{ width: 64, height: 64 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="flex-1 text-[13.5px] leading-[19px] text-gris">Marca con la estrella tus vehículos de siempre, desde su ficha, y aparecen aquí para verlos con un toque.</Text>
        </View>
      </Hoja>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {favoritos.map((v, i) => (
        <Aparece key={v.id} indice={i}>
          <Pulsa
            onPress={() => router.push(`/detalle/${v.id}`)}
            accessibilityLabel={`${v.placa}, ${v.choferes ?? 'sin chofer'}, entregó ${montoCorto(v.entregado_mes)} este mes`}
            className="w-[124px] items-center gap-xs rounded-tarjeta bg-superficie px-s py-m shadow-tarjeta"
          >
            <Image source={imagenTipo(v.tipo)} style={{ width: 56, height: 56 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-center font-extra text-[14px] text-tinta" numberOfLines={1}>
              {v.placa}
            </Text>
            <Text className="text-[12px] text-gris" numberOfLines={1}>
              {v.choferes?.split(',')[0] ?? 'Sin chofer'}
            </Text>
            <Text className="font-negrita text-[12px] text-exito dark:text-exito-claro" numberOfLines={1}>
              {oculto ? '•••' : montoCorto(v.entregado_mes - v.gastos_dueno_mes)}
            </Text>
          </Pulsa>
        </Aparece>
      ))}
    </ScrollView>
  );
}

export function DatoChip({ icono, etiqueta, valor, alerta }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={alerta ? pal.deuda : pal.acento} />
      <View className="shrink">
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

export function Estadistica({ icono, valor, etiqueta, oscuro }: { icono: keyof typeof Ionicons.glyphMap; valor: string; etiqueta: string; oscuro?: boolean }) {
  return (
    <View className="flex-1 flex-row items-center gap-m" accessible accessibilityLabel={`${valor} ${etiqueta}`}>
      <IconoMarca icono={icono} tamano={44} variante={oscuro ? 'oscuro' : 'marca'} />
      <View className="shrink">
        <Text className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
          {valor}
        </Text>
        <Text className="text-[13px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
      </View>
    </View>
  );
}
