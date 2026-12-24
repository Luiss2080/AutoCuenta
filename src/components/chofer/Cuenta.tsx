/** Piezas de la cuenta de un chofer: tarjeta del saldo, desglose de lo pendiente y libro con saldo acumulado. */
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { CuentaChofer } from '../../db/cuenta';
import { textoSaldo, type FilaLibro } from '../../lib/cuenta';
import { fechaAmigable } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { nombreCategoria } from '../../ui/categorias';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { ContadorMonto, FilaDato, Hoja, Insignia, Separador } from '../ui';
import { DatoChip } from '../inicio/Piezas';

const TONO = { deuda: 'deuda', favor: 'exito', aldia: 'neutro' } as const;

export function TarjetaSaldo({ cuenta, oculto, titulo }: { cuenta: CuentaChofer; oculto: boolean; titulo?: string }) {
  const est = textoSaldo(cuenta.saldo);
  const p = cuenta.pendiente;
  return (
    <Hoja relleno={espacios.xl} curva className="gap-m">
      <View className="flex-row items-center justify-between gap-m">
        <Text className="flex-1 text-[14px] text-gris">{titulo ?? (cuenta.saldo < 0 ? 'Tiene a favor' : 'Debe en total')}</Text>
        <Insignia texto={est.texto} tono={TONO[est.tono]} icono={est.tono === 'deuda' ? 'alert-circle' : 'checkmark-circle'} />
      </View>
      <ContadorMonto valor={Math.abs(cuenta.saldo)} oculto={oculto} className="font-extra text-[40px] tracking-[-1px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
      <View className="flex-row gap-s">
        <DatoChip icono="calendar" etiqueta="Sin liquidar" valor={`${p.diasTrabajados} ${p.diasTrabajados === 1 ? 'día' : 'días'}`} />
        <DatoChip icono="trending-down" etiqueta="Faltantes" valor={oculto ? '•••' : formatearMonto(p.faltante)} alerta={p.faltante > 0} />
      </View>
    </Hoja>
  );
}

/** Desglose de lo que todavía no se liquidó (RB-05). */
export function DesglosePendiente({ cuenta, oculto }: { cuenta: CuentaChofer; oculto: boolean }) {
  const p = cuenta.pendiente;
  const m = (n: number) => (oculto ? '•••' : formatearMonto(n));
  return (
    <Hoja relleno={espacios.l}>
      <FilaDato etiqueta="Saldo de liquidaciones anteriores" valor={m(cuenta.arrastre)} />
      <FilaDato etiqueta={`Pactado (${p.diasTrabajados} días, ${p.diasLibres} libres)`} valor={m(p.pactado)} />
      <FilaDato etiqueta="Entregado" valor={m(p.entregado)} />
      <FilaDato etiqueta="Faltantes" valor={m(p.faltante)} />
      <FilaDato etiqueta="Sobrantes" valor={m(p.sobrante)} />
      <FilaDato etiqueta="Gastos a su cargo" valor={m(p.descuentos)} />
      <FilaDato etiqueta="Adelantos y otras deudas" valor={m(p.adelantos + p.deudas)} />
      <FilaDato etiqueta="Pagos" valor={m(p.pagos)} />
      <FilaDato etiqueta={cuenta.saldo < 0 ? 'Saldo a favor' : 'Debe'} valor={m(Math.abs(cuenta.saldo))} destacado separador={false} />
    </Hoja>
  );
}

export function FilaLibroCuenta({ fila, hoy, oculto }: { fila: FilaLibro; hoy: string; oculto: boolean }) {
  const pal = usePaleta();
  const cargo = fila.cargo > 0;
  const neutro = !cargo && fila.abono === 0;
  const detalle = fila.clave.startsWith('g') ? nombreCategoria(fila.detalle) : fila.detalle;
  const color = neutro ? pal.gris : cargo ? pal.deuda : pal.exito;
  return (
    <View className="min-h-[60px] flex-row items-center gap-m py-s" accessible accessibilityLabel={`${fila.titulo}, ${fechaAmigable(fila.fecha, hoy)}, saldo ${formatearMonto(fila.saldo)}`}>
      <View className="h-10 w-10 items-center justify-center rounded-[13px]" style={{ backgroundColor: neutro ? pal.fondo : cargo ? pal.deudaSuave : pal.exitoSuave }}>
        <Ionicons name={neutro ? 'remove' : cargo ? 'arrow-up' : 'arrow-down'} size={18} color={color} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {fila.titulo}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {[fechaAmigable(fila.fecha, hoy), detalle, fila.liquidado ? 'liquidado' : null].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <View className="items-end">
        <Text className="font-extra text-[14px]" style={{ color }}>
          {oculto ? '•••' : neutro ? 'Bs 0' : `${cargo ? '+' : '−'} ${formatearMonto(cargo ? fila.cargo : fila.abono)}`}
        </Text>
        <Text className="text-[11.5px] text-gris">Saldo {oculto ? '•••' : formatearMonto(fila.saldo)}</Text>
      </View>
    </View>
  );
}

export function LibroCuenta({ filas, hoy, oculto }: { filas: FilaLibro[]; hoy: string; oculto: boolean }) {
  return (
    <Hoja relleno={espacios.m}>
      {filas.map((f, i) => (
        <View key={f.clave}>
          {i > 0 ? <Separador /> : null}
          <FilaLibroCuenta fila={f} hoy={hoy} oculto={oculto} />
        </View>
      ))}
    </Hoja>
  );
}
