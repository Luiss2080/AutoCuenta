/** Avisos de la flota (como las alertas de CrucePass): se calculan con los datos, sin servidor. */
import { diasEntre, fechaCorta } from './fechas';
import { formatearMonto } from './format';

export type TipoAviso = 'entrega_pendiente' | 'deuda_alta' | 'sin_chofer' | 'vencimiento' | 'sin_liquidar';

export type AvisoFlota = {
  /** Clave estable para marcar como leído (cambia si cambia la situación). */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  /** Ruta que abre el aviso. */
  ruta: string;
  urgente: boolean;
};

export type DatosAvisos = {
  hoy: string;
  /** Asignaciones vigentes sin entrega registrada hoy. */
  pendientes: { asignacion_id: number; chofer: string; placa: string }[];
  choferes: { id: number; nombre: string; saldo: number; ultima_liquidacion: string | null; primera_entrega: string | null }[];
  vehiculosSinChofer: { id: number; placa: string }[];
  vencimientos: { id: number; placa: string; que: 'seguro' | 'revisión técnica'; fecha: string }[];
  /** Deuda desde la que se avisa. */
  limiteDeuda: number;
  /** Días sin liquidar desde los que se avisa. */
  diasSinLiquidar: number;
};

export const DIAS_AVISO_VENCIMIENTO = 30;

export function generarAvisos(d: DatosAvisos): AvisoFlota[] {
  const lista: AvisoFlota[] = [];
  for (const p of d.pendientes) {
    lista.push({ clave: `pend:${p.asignacion_id}:${d.hoy}`, tipo: 'entrega_pendiente', titulo: `Falta la entrega de ${p.chofer}`, detalle: `${p.placa} · todavía no registraste la entrega de hoy`, ruta: '/entrega-diaria', urgente: false });
  }
  for (const c of d.choferes) {
    if (c.saldo >= d.limiteDeuda && c.saldo > 0) {
      lista.push({ clave: `deuda:${c.id}:${Math.round(c.saldo)}`, tipo: 'deuda_alta', titulo: `${c.nombre} debe ${formatearMonto(c.saldo)}`, detalle: `Pasa el límite de aviso de ${formatearMonto(d.limiteDeuda)}`, ruta: `/chofer/${c.id}`, urgente: true });
    }
    const desde = c.ultima_liquidacion ?? c.primera_entrega;
    if (desde) {
      const dias = diasEntre(desde, d.hoy);
      if (dias >= d.diasSinLiquidar) {
        lista.push({ clave: `liq:${c.id}:${desde}`, tipo: 'sin_liquidar', titulo: `${c.nombre} lleva ${dias} días sin liquidar`, detalle: c.ultima_liquidacion ? `Última liquidación hasta el ${fechaCorta(c.ultima_liquidacion)}` : 'Todavía no tiene ninguna liquidación', ruta: `/comprobante-liquidacion?chofer=${c.id}`, urgente: false });
      }
    }
  }
  for (const v of d.vehiculosSinChofer) {
    lista.push({ clave: `sin:${v.id}`, tipo: 'sin_chofer', titulo: `${v.placa} no tiene chofer`, detalle: 'Asígnale un chofer para registrar sus entregas', ruta: `/detalle/${v.id}`, urgente: false });
  }
  for (const v of d.vencimientos) {
    const dias = diasEntre(d.hoy, v.fecha);
    if (dias > DIAS_AVISO_VENCIMIENTO) continue;
    const art = v.que === 'seguro' ? 'el' : 'la'; // «el seguro», «la revisión técnica»
    const titulo =
      dias < 0 ? `Venció ${art} ${v.que} de ${v.placa}` : dias === 0 ? `Hoy vence ${art} ${v.que} de ${v.placa}` : `${art === 'el' ? 'El' : 'La'} ${v.que} de ${v.placa} vence en ${dias} ${dias === 1 ? 'día' : 'días'}`;
    lista.push({ clave: `venc:${v.id}:${v.que}:${v.fecha}`, tipo: 'vencimiento', titulo, detalle: `Fecha: ${fechaCorta(v.fecha)}`, ruta: `/detalle/${v.id}`, urgente: dias <= 7 });
  }
  return lista.sort((a, b) => Number(b.urgente) - Number(a.urgente));
}
