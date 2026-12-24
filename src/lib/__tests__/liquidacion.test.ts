import { csvGanancia, escapar, htmlGanancia, htmlLiquidacion } from '../documentos';
import { margen, rankingGanancia, totalesRanking } from '../ganancia';
import { motivoNoEditarLiquidado, revisarDuplicado } from '../gastos';
import { calcularLiquidacion, mensajeLiquidacion, motivoPeriodoLiquidado, rangoPeriodo, textoSaldoFinal, validarRango } from '../liquidacion';

describe('HU-05 liquidación', () => {
  it('rangos de período (semana de lunes a hoy)', () => {
    expect(rangoPeriodo('hoy', '2026-12-24')).toEqual({ desde: '2026-12-24', hasta: '2026-12-24' });
    expect(rangoPeriodo('semana', '2026-12-24')).toEqual({ desde: '2026-12-21', hasta: '2026-12-24' });
    expect(rangoPeriodo('semana_pasada', '2026-12-24')).toEqual({ desde: '2026-12-14', hasta: '2026-12-20' });
    expect(rangoPeriodo('mes', '2026-12-24')).toEqual({ desde: '2026-12-01', hasta: '2026-12-24' });
  });
  it('valida el rango', () => {
    expect(validarRango('2026-12-10', '2026-12-01', '2026-12-24')).not.toBeNull();
    expect(validarRango('2026-12-10', '2026-12-30', '2026-12-24')).not.toBeNull();
    expect(validarRango('2026-12-10', '2026-12-20', '2026-12-24')).toBeNull();
  });
  it('RP-05: un período ya liquidado no se vuelve a sumar', () => {
    const previas = [{ id: 1, desde: '2026-12-14', hasta: '2026-12-20', turno: 'todos', anulada: 0 }];
    expect(motivoPeriodoLiquidado({ desde: '2026-12-20', hasta: '2026-12-24', turno: 'todos' }, previas)).toContain('Un período ya liquidado no se vuelve a sumar');
    expect(motivoPeriodoLiquidado({ desde: '2026-12-21', hasta: '2026-12-24', turno: 'todos' }, previas)).toBeNull();
    expect(motivoPeriodoLiquidado({ desde: '2026-12-15', hasta: '2026-12-15', turno: 'dia' }, [{ ...previas[0], anulada: 1 }])).toBeNull();
  });
  it('por turno: el día y la noche se liquidan por separado', () => {
    const dia = [{ id: 1, desde: '2026-12-24', hasta: '2026-12-24', turno: 'dia', anulada: 0 }];
    expect(motivoPeriodoLiquidado({ desde: '2026-12-24', hasta: '2026-12-24', turno: 'noche' }, dia)).toBeNull();
    expect(motivoPeriodoLiquidado({ desde: '2026-12-24', hasta: '2026-12-24', turno: 'todos' }, dia)).not.toBeNull();
  });
  it('calcula el saldo final con el saldo anterior (arrastre del saldo a favor)', () => {
    const c = calcularLiquidacion([{ id: 1, fecha: '2026-12-24', pactado: 150, entregado: 100, libre: 0 }], [{ id: 1, fecha: '2026-12-24', monto: 20 }], [], -30);
    expect(c.saldoPeriodo).toBe(70);
    expect(c.saldoFinal).toBe(40);
    expect(textoSaldoFinal(-10)).toBe('A favor Bs 10,00');
    const msj = mensajeLiquidacion({ flota: 'Flota', chofer: 'Juan', desde: '2026-12-24', hasta: '2026-12-24', calculo: c });
    expect(msj).toContain('Saldo final: Debe Bs 40,00');
    expect(msj).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
  it('arma el PDF con entregas, descuentos y saldo', () => {
    const calculo = calcularLiquidacion([{ id: 1, fecha: '2026-12-24', pactado: 150, entregado: 100, libre: 0 }], [{ id: 1, fecha: '2026-12-24', monto: 20 }], [], 0);
    const html = htmlLiquidacion({ flota: 'Flota <Sur>', chofer: 'Juan', numero: 3, desde: '2026-12-24', hasta: '2026-12-24', turno: 'Todos los turnos', calculo, entregas: [{ fecha: '2026-12-24', placa: '2345ABC', pactado: 150, entregado: 100, libre: false }], descuentos: [{ fecha: '2026-12-24', detalle: 'Lavado', monto: 20 }] }, '2026-12-24');
    expect(html).toContain('Flota &lt;Sur&gt;');
    expect(html).toContain('N.° 3');
    expect(html).toContain('Lavado');
    expect(html).toContain('Debe Bs 70,00');
    expect(escapar('"a"')).toBe('&quot;a&quot;');
  });
});

describe('HU-03 gastos', () => {
  const previo = { id: 1, vehiculo_id: 1, fecha: '2026-12-24', categoria: 'combustible', monto: 80, comprobante: 'F-001' };
  it('RP-03: bloquea el mismo comprobante y pide confirmar un gasto igual', () => {
    expect(revisarDuplicado({ vehiculo_id: 1, fecha: '2026-12-23', categoria: 'lavado', monto: 10, comprobante: ' f-001 ' }, [previo]).tipo).toBe('bloquear');
    expect(revisarDuplicado({ vehiculo_id: 1, fecha: '2026-12-24', categoria: 'combustible', monto: 80 }, [previo]).tipo).toBe('confirmar');
    expect(revisarDuplicado({ vehiculo_id: 2, fecha: '2026-12-24', categoria: 'combustible', monto: 80, comprobante: 'F-001' }, [previo]).tipo).toBe('ninguno');
    expect(revisarDuplicado({ ...previo }, [previo]).tipo).toBe('ninguno');
  });
  it('lo liquidado no se edita', () => {
    expect(motivoNoEditarLiquidado(5)).toContain('liquidación cerrada');
    expect(motivoNoEditarLiquidado(null)).toBeNull();
  });
});

describe('HU-06 ganancia por vehículo', () => {
  const vehiculos = [
    { id: 1, placa: '111AAA', modelo: 'A', tipo: 'taxi' },
    { id: 2, placa: '222BBB', modelo: 'B', tipo: 'moto' },
    { id: 3, placa: '333CCC', modelo: 'C', tipo: 'micro' },
  ];
  it('ganancia es entregas menos gastos del dueño y RP-06 muestra cero', () => {
    const r = rankingGanancia(vehiculos, [
      { vehiculo_id: 1, entregas: 3000, gastos_dueno: 500, gastos_chofer: 50, dias: 20 },
      { vehiculo_id: 2, entregas: 1000, gastos_dueno: 1200, dias: 10 },
    ]);
    expect(r.map((f) => f.placa)).toEqual(['111AAA', '333CCC', '222BBB']);
    expect(r[0]).toMatchObject({ ganancia: 2500, porDia: 125, puesto: 1, gastosChofer: 50 });
    expect(r[1]).toMatchObject({ entregas: 0, gastosDueno: 0, ganancia: 0 });
    expect(totalesRanking(r).ganancia).toBe(2300);
    expect(margen(r[1])).toBeNull();
    expect(margen(r[0])).toBe(83);
  });
  it('exporta PDF y CSV', () => {
    const r = rankingGanancia(vehiculos, []);
    expect(htmlGanancia('Flota', 'diciembre de 2026', r, '2026-12-24')).toContain('333CCC');
    const c = csvGanancia(r);
    expect(c.startsWith('\uFEFFPuesto;Placa')).toBe(true);
    expect(c).toContain('0,00');
  });
});
