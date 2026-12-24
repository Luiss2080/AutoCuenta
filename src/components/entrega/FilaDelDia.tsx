/** Fila de la entrega del día: vehículo, chofer, turno, lo pactado y el estado (pendiente, completa, faltante, sobrante o libre). */
import { Image, View } from 'react-native';

import type { FilaDelDia } from '../../db/entregas';
import { diferenciaEntrega, estadoEntrega } from '../../lib/cuenta';
import { formatearMonto } from '../../lib/format';
import { nombreTurno } from '../../lib/flota';
import { imagenTipo } from '../../ui/imagenes';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';

const ESTADO = {
  pendiente: { texto: 'Pendiente', tono: 'aviso', icono: 'hourglass' },
  libre: { texto: 'Día libre', tono: 'marca', icono: 'bed' },
  completa: { texto: 'Completa', tono: 'exito', icono: 'checkmark-circle' },
  faltante: { texto: 'Faltante', tono: 'deuda', icono: 'trending-down' },
  sobrante: { texto: 'Sobrante', tono: 'exito', icono: 'trending-up' },
} as const;

export function FilaDelDiaItem({ fila: f, oculto, onPress, onMenu }: { fila: FilaDelDia; oculto: boolean; onPress: () => void; onMenu?: () => void }) {
  const e = f.entrega;
  const est = e ? estadoEntrega(e) : 'pendiente';
  const dif = e && !e.libre ? diferenciaEntrega(e) : 0;
  const m = (n: number) => (oculto ? '•••' : formatearMonto(n));
  const pacto = f.modalidad === 'porcentaje' ? `chofer ${f.porcentaje_conductor} %` : `cuota ${m(f.cuota)}`;
  const s = ESTADO[est];
  return (
    <Pulsa
      onPress={onPress}
      onLongPress={onMenu}
      accessibilityHint={onMenu ? 'Mantén presionado para ver más opciones' : undefined}
      accessibilityLabel={`${f.chofer}, ${f.placa}, ${nombreTurno(f.turno)}, ${s.texto}${e && !e.libre ? `, entregó ${formatearMonto(e.entregado)}` : ''}`}
      className="min-h-[68px] flex-row items-center gap-m bg-superficie py-s"
    >
      <View className="h-12 w-12 items-center justify-center rounded-icono bg-marca-suave">
        <Image source={imagenTipo(f.tipo)} style={{ width: 42, height: 42 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <View className="flex-1 gap-[3px]">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {f.chofer}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {f.placa} · {nombreTurno(f.turno)} · {pacto}
        </Text>
      </View>
      <View className="items-end gap-[3px]">
        {e && !e.libre ? <Text className="font-extra text-[14.5px] text-tinta">{m(e.entregado)}</Text> : null}
        <Insignia texto={dif ? `${dif < 0 ? 'Faltan' : 'Sobran'} ${m(Math.abs(dif))}` : s.texto} tono={s.tono} icono={e?.liquidacion_id ? 'lock-closed' : s.icono} />
      </View>
    </Pulsa>
  );
}
