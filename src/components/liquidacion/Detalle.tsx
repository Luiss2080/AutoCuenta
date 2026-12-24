/** Piezas de la liquidación: resumen del cálculo, entregas del período y armado del comprobante. */
import type { SQLiteDatabase } from 'expo-sqlite';
import { View } from 'react-native';

import { leerAjuste } from '../../db/ajustes';
import { movimientosDeLiquidacion, type EntregaLiq, type Liquidacion } from '../../db/liquidaciones';
import { diferenciaEntrega } from '../../lib/cuenta';
import type { DatosComprobante } from '../../lib/documentos';
import { fechaCorta } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { nombreTurno } from '../../lib/flota';
import { TURNOS_LIQUIDACION, textoSaldoFinal, type CalculoLiquidacion } from '../../lib/liquidacion';
import { NOMBRE } from '../../theme';
import { nombreCategoria } from '../../ui/categorias';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { FilaDato, Hoja, OpcionHoja, Separador } from '../ui';

export const nombreTurnoLiq = (t: string) => TURNOS_LIQUIDACION.find((x) => x.valor === t)?.texto ?? 'Todos los turnos';

export function ResumenLiquidacion({ calculo: c, oculto }: { calculo: CalculoLiquidacion; oculto?: boolean }) {
  const m = (n: number) => (oculto ? '•••' : formatearMonto(n));
  return (
    <Hoja relleno={espacios.l}>
      <FilaDato etiqueta={`Pactado · ${c.diasTrabajados} ${c.diasTrabajados === 1 ? 'día' : 'días'}`} valor={m(c.pactado)} />
      <FilaDato etiqueta="Entregado" valor={m(c.entregado)} />
      {c.faltante ? <FilaDato etiqueta="Faltante" valor={`+ ${m(c.faltante)}`} /> : null}
      {c.sobrante ? <FilaDato etiqueta="Sobrante" valor={`− ${m(c.sobrante)}`} /> : null}
      {c.diasLibres ? <FilaDato etiqueta="Días libres (sin deuda)" valor={String(c.diasLibres)} /> : null}
      {c.descuentos ? <FilaDato etiqueta="Gastos a su cargo" valor={`+ ${m(c.descuentos)}`} /> : null}
      {c.adelantos + c.deudas ? <FilaDato etiqueta="Adelantos y otras deudas" valor={`+ ${m(c.adelantos + c.deudas)}`} /> : null}
      {c.pagos ? <FilaDato etiqueta="Pagos" valor={`− ${m(c.pagos)}`} /> : null}
      <FilaDato etiqueta="Saldo anterior" valor={oculto ? '•••' : textoSaldoFinal(c.saldoAnterior)} />
      <FilaDato etiqueta="Saldo final" valor={oculto ? '•••' : textoSaldoFinal(c.saldoFinal)} destacado separador={false} />
    </Hoja>
  );
}

export function EntregasLiquidacion({ entregas, oculto }: { entregas: EntregaLiq[]; oculto?: boolean }) {
  const m = (n: number) => (oculto ? '•••' : formatearMonto(n));
  return (
    <Hoja relleno={espacios.m}>
      {entregas.map((e, i) => {
        const d = diferenciaEntrega(e);
        return (
          <View key={e.id}>
            {i > 0 ? <Separador /> : null}
            <OpcionHoja
              icono={e.libre ? 'bed' : 'cash'}
              texto={`${fechaCorta(e.fecha)} · ${e.placa}`}
              detalle={`${nombreTurno(e.turno)} · ${e.libre ? 'día libre' : `pactado ${m(e.pactado)}`}`}
              derecha={
                <View className="items-end">
                  <Text className="font-extra text-[14px] text-tinta">{e.libre ? '—' : m(e.entregado)}</Text>
                  {d ? <Text className={`text-[11.5px] font-negrita ${d < 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`}>{d < 0 ? `faltan ${m(-d)}` : `sobran ${m(d)}`}</Text> : null}
                </View>
              }
            />
          </View>
        );
      })}
    </Hoja>
  );
}

/** Cálculo guardado de una liquidación cerrada (la columna «adelantos» guarda adelantos y otras deudas). */
export function calculoGuardado(l: Liquidacion, diasTrabajados: number): CalculoLiquidacion {
  const periodo = l.saldo_final - l.saldo_anterior;
  return {
    pactado: l.pactado,
    entregado: l.total,
    faltante: l.faltante,
    sobrante: l.sobrante,
    diasLibres: l.dias_libres,
    diasTrabajados,
    descuentos: l.descuentos,
    adelantos: l.adelantos,
    deudas: 0,
    pagos: l.pagos,
    saldo: periodo,
    saldoAnterior: l.saldo_anterior,
    saldoPeriodo: periodo,
    saldoFinal: l.saldo_final,
  };
}

/** Datos del comprobante PDF de una liquidación cerrada. */
export async function datosComprobante(db: SQLiteDatabase, l: Liquidacion): Promise<{ datos: DatosComprobante; entregas: EntregaLiq[] }> {
  const [mov, flota] = await Promise.all([movimientosDeLiquidacion(db, l), leerAjuste(db, 'flota_nombre')]);
  const trabajados = mov.entregas.filter((e) => !e.libre).length;
  return {
    entregas: mov.entregas,
    datos: {
      flota: flota ?? NOMBRE,
      chofer: l.chofer,
      numero: l.id,
      desde: l.desde,
      hasta: l.hasta,
      turno: nombreTurnoLiq(l.turno),
      calculo: calculoGuardado(l, trabajados),
      entregas: mov.entregas.map((e) => ({ fecha: e.fecha, placa: e.placa, pactado: e.pactado, entregado: e.entregado, libre: !!e.libre })),
      descuentos: mov.descuentos.map((g) => ({ fecha: g.fecha, detalle: `${nombreCategoria(g.categoria)} · ${g.placa}${g.nota ? ` · ${g.nota}` : ''}`, monto: g.monto })),
      anulada: !!l.anulada,
    },
  };
}
