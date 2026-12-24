/** Filas de la lista de la flota: vehículo (con su tipo, choferes y lo entregado en el mes) y chofer (con su saldo). */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, View } from 'react-native';

import type { ChoferResumen } from '../../db/choferes';
import type { VehiculoResumen } from '../../db/vehiculos';
import { textoSaldo } from '../../lib/cuenta';
import { diasEntre, hace } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { nombreTipo } from '../../lib/flota';
import { mostrarTelefono } from '../../lib/telefono';
import { colores } from '../../theme';
import { imagenTipo } from '../../ui/imagenes';
import { Text } from '../Texto';
import { Avatar, Insignia, Pulsa } from '../ui';

/** Días hasta un vencimiento; null si no hay fecha. */
function proximoVencimiento(v: VehiculoResumen, hoy: string): { que: string; dias: number } | null {
  const lista = [
    v.seguro_vence ? { que: 'Seguro', dias: diasEntre(hoy, v.seguro_vence) } : null,
    v.revision_vence ? { que: 'Revisión', dias: diasEntre(hoy, v.revision_vence) } : null,
  ].filter((x): x is { que: string; dias: number } => !!x);
  return lista.sort((a, b) => a.dias - b.dias)[0] ?? null;
}

export function FilaVehiculo({ vehiculo: v, hoy, oculto, onMenu }: { vehiculo: VehiculoResumen; hoy: string; oculto?: boolean; onMenu: () => void }) {
  const ven = proximoVencimiento(v, hoy);
  const alerta = ven && ven.dias <= 30;
  return (
    <Pulsa
      onPress={() => router.push(`/detalle/${v.id}`)}
      onLongPress={onMenu}
      accessibilityHint="Mantén presionado para ver más opciones"
      accessibilityLabel={`${v.placa}, ${nombreTipo(v.tipo)} ${v.modelo}, ${v.choferes ?? 'sin chofer'}${v.activo ? '' : ', inactivo'}`}
      className="flex-row items-center gap-m py-m"
    >
      <View className={`h-[52px] w-[52px] items-center justify-center rounded-icono bg-marca-suave ${v.activo ? '' : 'opacity-50'}`}>
        <Image source={imagenTipo(v.tipo)} style={{ width: 46, height: 46 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <View className="flex-1 gap-[3px]">
        <View className="flex-row items-center gap-s">
          <Text className="font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {v.placa}
          </Text>
          {v.favorito ? <Ionicons name="star" size={14} color={colores.dorado} accessibilityLabel="Favorito" /> : null}
          <Text className="flex-1 text-[13px] text-gris" numberOfLines={1}>
            {v.modelo}
          </Text>
          <Text className="font-extra text-[14.5px] text-tinta">{oculto ? '•••' : formatearMonto(v.entregado_mes)}</Text>
        </View>
        <View className="flex-row items-center justify-between gap-s">
          <Text className="flex-1 text-[12.5px] text-gris" numberOfLines={1}>
            {!v.activo ? 'Inactivo' : v.choferes ?? 'Sin chofer asignado'}
          </Text>
          {alerta ? (
            <Insignia texto={ven.dias < 0 ? `${ven.que} vencido` : `${ven.que} en ${ven.dias} d`} tono={ven.dias < 0 ? 'peligro' : 'aviso'} icono="alarm" />
          ) : !v.choferes && v.activo ? (
            <Insignia texto="Sin chofer" tono="neutro" />
          ) : (
            <Text className="text-[11.5px] text-gris">este mes</Text>
          )}
        </View>
      </View>
    </Pulsa>
  );
}

const TONO = { deuda: 'deuda', favor: 'exito', aldia: 'neutro' } as const;

export function FilaChofer({ chofer: c, hoy, oculto, onMenu }: { chofer: ChoferResumen; hoy: string; oculto?: boolean; onMenu: () => void }) {
  const est = textoSaldo(c.saldo);
  const detalle = !c.activo
    ? 'Inactivo'
    : (c.vehiculos ?? 'Sin vehículo') + (c.ultima_liquidacion ? ` · liquidado ${hace(diasEntre(c.ultima_liquidacion, hoy))}` : c.telefono ? ` · ${mostrarTelefono(c.telefono)}` : '');
  return (
    <Pulsa
      onPress={() => router.push(`/chofer/${c.id}`)}
      onLongPress={onMenu}
      accessibilityHint="Mantén presionado para ver más opciones"
      accessibilityLabel={`${c.nombre}, ${est.texto}${c.saldo ? ` ${formatearMonto(Math.abs(c.saldo))}` : ''}`}
      className="flex-row items-center gap-m py-m"
    >
      <Avatar nombre={c.nombre} apagado={!c.activo} />
      <View className="flex-1 gap-[3px]">
        <View className="flex-row items-center justify-between gap-s">
          <Text className="flex-1 font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {c.nombre}
          </Text>
          <Text className={`font-extra text-[15px] ${c.saldo > 0 ? 'text-deuda dark:text-deuda-claro' : c.saldo < 0 ? 'text-exito dark:text-exito-claro' : 'text-gris'}`}>
            {oculto ? '•••' : c.saldo ? formatearMonto(Math.abs(c.saldo)) : 'Al día'}
          </Text>
        </View>
        <View className="flex-row items-center justify-between gap-s">
          <Text className="flex-1 text-[12.5px] text-gris" numberOfLines={1}>
            {detalle}
          </Text>
          {c.saldo ? <Insignia texto={est.texto} tono={TONO[est.tono]} /> : null}
        </View>
      </View>
    </Pulsa>
  );
}
