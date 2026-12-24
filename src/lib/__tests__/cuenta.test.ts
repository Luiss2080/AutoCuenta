import { diferenciaEntrega, estadoEntrega, libroCuenta, resumenCuenta, textoSaldo, validarPago } from '../cuenta';
import { pactadoDe, validarEntrega } from '../entrega';

const e = (id: number, pactado: number, entregado: number, libre = 0, fecha = `2026-12-0${id}`) => ({ id, fecha, pactado, entregado, libre });

describe('HU-02 entrega diaria', () => {
  it('muestra la diferencia con lo pactado', () => {
    expect(diferenciaEntrega(e(1, 150, 120))).toBe(-30);
    expect(diferenciaEntrega(e(1, 150, 160))).toBe(10);
    expect(estadoEntrega(e(1, 150, 150))).toBe('completa');
  });
  it('RP-02: un día libre no genera deuda', () => {
    expect(diferenciaEntrega(e(1, 150, 0, 1))).toBe(0);
    expect(estadoEntrega(e(1, 150, 0, 1))).toBe('libre');
    expect(resumenCuenta([e(1, 150, 0, 1)], [], []).saldo).toBe(0);
  });
  it('pactado por cuota fija o por porcentaje', () => {
    expect(pactadoDe({ modalidad: 'cuota', cuota: 150, porcentaje_conductor: 50 }, null)).toBe(150);
    expect(pactadoDe({ modalidad: 'porcentaje', cuota: 0, porcentaje_conductor: 40 }, 500)).toBe(300);
    expect(pactadoDe({ modalidad: 'porcentaje', cuota: 0, porcentaje_conductor: 40 }, null)).toBe(0);
  });
  it('valida el formulario', () => {
    const a = { modalidad: 'cuota', cuota: 150, porcentaje_conductor: 50 };
    expect(validarEntrega({ libre: false, entregado: '', producido: '' }, a)).toEqual({ ok: false, errores: { entregado: 'Completa este campo' } });
    expect(validarEntrega({ libre: false, entregado: '0', producido: '' }, a)).toMatchObject({ ok: true, entregado: 0, pactado: 150 });
    expect(validarEntrega({ libre: true, entregado: '', producido: '' }, a)).toMatchObject({ ok: true, pactado: 0 });
    const p = { modalidad: 'porcentaje', cuota: 0, porcentaje_conductor: 40 };
    expect(validarEntrega({ libre: false, entregado: '300', producido: '' }, p)).toMatchObject({ ok: false });
  });
});

describe('HU-04 deudas y adelantos', () => {
  it('el saldo se acumula hasta pagarse', () => {
    const r = resumenCuenta([e(1, 150, 120), e(2, 150, 160), e(3, 150, 0, 1)], [{ id: 1, fecha: '2026-12-02', monto: 25 }], [
      { id: 1, fecha: '2026-12-02', tipo: 'adelanto', monto: 50 },
      { id: 2, fecha: '2026-12-03', tipo: 'deuda', monto: 15 },
      { id: 3, fecha: '2026-12-04', tipo: 'pago', monto: 40 },
    ]);
    expect(r).toMatchObject({ faltante: 30, sobrante: 10, diasLibres: 1, diasTrabajados: 2, descuentos: 25, adelantos: 50, deudas: 15, pagos: 40 });
    expect(r.saldo).toBe(70);
  });
  it('RP-04: un pago no supera la deuda', () => {
    expect(validarPago(80, 70)).toContain('Un pago no supera la deuda');
    expect(validarPago(70, 70)).toBeNull();
    expect(validarPago(10, 0)).toContain('no tiene deuda');
  });
  it('saldo a favor y al día', () => {
    expect(textoSaldo(-5).tono).toBe('favor');
    expect(textoSaldo(0).texto).toBe('Al día');
  });
  it('el libro acumula el saldo del más viejo al más nuevo', () => {
    const libro = libroCuenta([e(1, 150, 120)], [], [{ id: 1, fecha: '2026-12-05', tipo: 'pago', monto: 30 }]);
    expect(libro.map((f) => f.saldo)).toEqual([0, 30]);
    expect(libro[1].titulo).toBe('Entrega con faltante');
  });
});
