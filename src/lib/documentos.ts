/** HTML de los PDF (comprobante de liquidación y reporte de ganancia) y CSV. Sin dependencias: se prueba en Jest. */
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { margen, type FilaGanancia } from './ganancia';
import { textoSaldoFinal, type CalculoLiquidacion } from './liquidacion';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #1c1917; margin: 0; padding: 28px; }
  .banda { background: linear-gradient(90deg, #854d0e, #a16207, #ca8a04); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  h2 { font-size: 15px; border-left: 4px solid #eab308; padding-left: 8px; margin: 22px 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #78716c; font-weight: 600; border-bottom: 1px solid #e7e5e4; padding: 6px 4px; }
  td { border-bottom: 1px solid #f5f5f4; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .total { display: flex; justify-content: space-between; background: #fef9c3; border-radius: 999px; padding: 10px 18px; margin-top: 14px; font-weight: 800; font-size: 16px; }
  .pie { margin-top: 26px; color: #78716c; font-size: 11px; text-align: center; }
  .firmas { display: flex; gap: 40px; margin-top: 46px; } .firmas div { flex: 1; border-top: 1px solid #a8a29e; padding-top: 6px; text-align: center; font-size: 12px; color: #57534e; }
`;

function pagina(titulo: string, cuerpo: string, generado: string): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con AutoCuenta el ${fechaCorta(generado)}. Documento interno de la flota, sin valor fiscal.</p></body></html>`;
}

const rango = (desde: string, hasta: string) => (desde === hasta ? fechaCorta(desde) : `${fechaCorta(desde)} al ${fechaCorta(hasta)}`);

export type DatosComprobante = {
  flota: string;
  chofer: string;
  numero: number | null;
  desde: string;
  hasta: string;
  turno: string;
  calculo: CalculoLiquidacion;
  entregas: { fecha: string; placa: string; pactado: number; entregado: number; libre: boolean }[];
  descuentos: { fecha: string; detalle: string; monto: number }[];
  anulada?: boolean;
};

/** Comprobante de liquidación: entregas, descuentos y saldo (HU-05). */
export function htmlLiquidacion(d: DatosComprobante, generado: string): string {
  const c = d.calculo;
  const entregas = d.entregas
    .map((e) => {
      const dif = e.libre ? 'Día libre' : formatearMonto(e.entregado - e.pactado);
      return `<tr><td>${fechaCorta(e.fecha)}</td><td>${escapar(e.placa)}</td><td class="n">${e.libre ? '-' : formatearMonto(e.pactado)}</td><td class="n">${e.libre ? '-' : formatearMonto(e.entregado)}</td><td class="n">${dif}</td></tr>`;
    })
    .join('');
  const descuentos = d.descuentos.map((g) => `<tr><td>${fechaCorta(g.fecha)}</td><td>${escapar(g.detalle)}</td><td class="n">${formatearMonto(g.monto)}</td></tr>`).join('');
  const fila = (t: string, v: number, signo = '') => (v ? `<tr><td>${t}</td><td class="n">${signo}${formatearMonto(v)}</td></tr>` : '');
  const cuerpo = `
    <div class="banda"><h1>${escapar(d.flota)}</h1><p>Comprobante de liquidación${d.numero ? ` N.° ${d.numero}` : ''} · ${rango(d.desde, d.hasta)} · ${escapar(d.turno)}${d.anulada ? ' · ANULADA' : ''}</p></div>
    <h2>Chofer</h2><p><strong>${escapar(d.chofer)}</strong></p>
    <h2>Entregas</h2>
    ${entregas ? `<table><tr><th>Fecha</th><th>Vehículo</th><th class="n">Pactado</th><th class="n">Entregado</th><th class="n">Diferencia</th></tr>${entregas}</table>` : '<p>Sin entregas en el período.</p>'}
    ${descuentos ? `<h2>Gastos a cargo del chofer</h2><table><tr><th>Fecha</th><th>Detalle</th><th class="n">Monto</th></tr>${descuentos}</table>` : ''}
    <h2>Resumen</h2>
    <table>
      ${fila('Total pactado', c.pactado)}${fila('Total entregado', c.entregado)}${fila('Faltante', c.faltante, '+ ')}${fila('Sobrante', c.sobrante, '- ')}
      ${fila('Gastos a su cargo', c.descuentos, '+ ')}${fila('Adelantos', c.adelantos, '+ ')}${fila('Otras deudas', c.deudas, '+ ')}${fila('Pagos', c.pagos, '- ')}
      ${c.diasLibres ? `<tr><td>Días libres (no generan deuda)</td><td class="n">${c.diasLibres}</td></tr>` : ''}
      <tr><td>Saldo anterior</td><td class="n">${textoSaldoFinal(c.saldoAnterior)}</td></tr>
    </table>
    <div class="total"><span>Saldo final</span><span>${textoSaldoFinal(c.saldoFinal)}</span></div>
    <div class="firmas"><div>Firma del dueño</div><div>Firma del chofer</div></div>`;
  return pagina(`Liquidación ${d.chofer}`, cuerpo, generado);
}

/** Reporte mensual de ganancia por vehículo (HU-06). */
export function htmlGanancia(flota: string, mes: string, filas: FilaGanancia[], generado: string): string {
  const cuerpoFilas = filas
    .map((f) => {
      const m = margen(f);
      return `<tr><td>${f.puesto}</td><td><strong>${escapar(f.placa)}</strong> ${escapar(f.modelo)}</td><td class="n">${formatearMonto(f.entregas)}</td><td class="n">${formatearMonto(f.gastosDueno)}</td><td class="n"><strong>${formatearMonto(f.ganancia)}</strong></td><td class="n">${m === null ? '-' : `${m} %`}</td></tr>`;
    })
    .join('');
  const total = filas.reduce((t, f) => t + f.ganancia, 0);
  const cuerpo = `
    <div class="banda"><h1>${escapar(flota)}</h1><p>Ganancia por vehículo · ${escapar(mes)}</p></div>
    <h2>Ranking (ganancia = entregas − gastos del dueño)</h2>
    <table><tr><th>#</th><th>Vehículo</th><th class="n">Entregas</th><th class="n">Gastos del dueño</th><th class="n">Ganancia</th><th class="n">Margen</th></tr>${cuerpoFilas}</table>
    <div class="total"><span>Ganancia de la flota</span><span>${formatearMonto(total)}</span></div>`;
  return pagina(`Ganancia ${mes}`, cuerpo, generado);
}

const celda = (v: string | number) => {
  const t = String(v);
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};
const num = (n: number) => n.toFixed(2).replace('.', ',');

/** CSV con punto y coma (Excel en español), decimales con coma y BOM para las tildes. */
export function csv(encabezados: string[], filas: (string | number)[][]): string {
  return '\uFEFF' + [encabezados.map(celda).join(';'), ...filas.map((f) => f.map((v) => celda(typeof v === 'number' ? num(v) : v)).join(';'))].join('\r\n');
}

export function csvGanancia(filas: FilaGanancia[]): string {
  return csv(
    ['Puesto', 'Placa', 'Modelo', 'Entregas', 'Gastos del dueño', 'Gastos del chofer', 'Ganancia', 'Días con entrega'],
    filas.map((f) => [String(f.puesto), f.placa, f.modelo, f.entregas, f.gastosDueno, f.gastosChofer, f.ganancia, String(f.dias)]),
  );
}
