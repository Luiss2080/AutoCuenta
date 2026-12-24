import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Evento, TipoEvento } from '../db/historial';
import { fechaCorta } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { textoSaldoFinal } from '../lib/liquidacion';
import { nombreCategoria } from '../ui/categorias';
import { usePaleta, type Paleta } from '../ui/paleta';
import { Text } from './Texto';
import { Pulsa } from './ui';

type Estilo = { icono: keyof typeof Ionicons.glyphMap; nombre: string; fondo: keyof Paleta; color: keyof Paleta };

const ESTILOS: Record<TipoEvento, Estilo> = {
  entrega: { icono: 'cash', nombre: 'Entrega', fondo: 'exitoSuave', color: 'exito' },
  libre: { icono: 'bed', nombre: 'Día libre', fondo: 'marcaSuave', color: 'acento' },
  gasto: { icono: 'receipt', nombre: 'Gasto', fondo: 'peligroSuave', color: 'peligro' },
  adelanto: { icono: 'arrow-up-circle', nombre: 'Adelanto', fondo: 'deudaSuave', color: 'deuda' },
  deuda: { icono: 'document-text', nombre: 'Otra deuda', fondo: 'deudaSuave', color: 'deuda' },
  pago: { icono: 'checkmark-done', nombre: 'Pago', fondo: 'exitoSuave', color: 'exito' },
  liquidacion: { icono: 'document-attach', nombre: 'Liquidación', fondo: 'marcaSuave', color: 'acento' },
};

/** «combustible · a cargo del dueño» → «Combustible · a cargo del dueño». */
function detalleLegible(e: Evento): string {
  if (e.tipo === 'liquidacion') return e.detalle.replace(/(\d{4}-\d{2}-\d{2}) al (\d{4}-\d{2}-\d{2})/, (_, d: string, h: string) => `${fechaCorta(d)} al ${fechaCorta(h)}`);
  if (e.tipo !== 'gasto') return e.detalle;
  const [cat, ...resto] = e.detalle.split(' · ');
  return [nombreCategoria(cat), ...resto].join(' · ');
}

type Props = { evento: Evento; onPress?: () => void; ocultarMonto?: boolean };

/** Fila del historial: ícono por tipo, quién o qué, detalle, monto y la diferencia con lo pactado. */
export function FilaEvento({ evento: e, onPress, ocultarMonto }: Props) {
  const pal = usePaleta();
  const est = ESTILOS[e.tipo];
  const anulada = !!e.anulada;
  const monto = ocultarMonto ? '•••' : e.tipo === 'liquidacion' ? textoSaldoFinal(e.monto) : e.tipo === 'libre' ? 'Sin deuda' : formatearMonto(e.monto);
  const dif = e.diferencia;
  const detalle = detalleLegible(e);
  return (
    <Pulsa
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={`${est.nombre} de ${e.titulo}, ${detalle}, ${monto}${dif ? `, ${dif < 0 ? 'faltante' : 'sobrante'} ${formatearMonto(Math.abs(dif))}` : ''}${anulada ? ', anulada' : ''}`}
      className="min-h-[64px] flex-row items-center gap-m py-s"
    >
      <View className="h-[44px] w-[44px] items-center justify-center rounded-[14px]" style={{ backgroundColor: anulada ? pal.fondo : (pal[est.fondo] as string) }}>
        <Ionicons name={est.icono} size={20} color={anulada ? pal.gris : (pal[est.color] as string)} />
      </View>
      <View className="flex-1">
        <Text className={`font-extra text-[15px] text-tinta ${anulada ? 'line-through' : ''}`} numberOfLines={1}>
          {e.titulo}
        </Text>
        <Text className="mt-[1px] text-[12.5px] text-gris" numberOfLines={1}>
          {est.nombre} · {detalle}
        </Text>
      </View>
      <View className="items-end gap-[2px]">
        <Text className={`font-extra text-[14.5px] text-tinta ${anulada ? 'line-through' : ''}`}>{monto}</Text>
        {dif && !ocultarMonto ? (
          <Text className="text-[11.5px] font-negrita" style={{ color: dif < 0 ? pal.deuda : pal.exito }}>
            {dif < 0 ? `Faltan ${formatearMonto(-dif)}` : `Sobran ${formatearMonto(dif)}`}
          </Text>
        ) : anulada ? (
          <Text className="text-[11.5px] font-negrita text-gris">Anulada</Text>
        ) : null}
      </View>
    </Pulsa>
  );
}

/** Ruta que abre un evento del historial. */
export function rutaEvento(e: Evento): string | null {
  if (e.tipo === 'liquidacion') return `/liquidacion/${e.clave.slice(1)}`;
  if (e.tipo === 'gasto') return `/gasto?id=${e.clave.slice(1)}`;
  if (e.chofer_id) return `/chofer/${e.chofer_id}`;
  return null;
}
