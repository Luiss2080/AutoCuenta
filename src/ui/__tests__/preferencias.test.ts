import { anchoCelda } from '../diseno';
import { leerTextos, PREFERENCIAS_INICIALES } from '../preferencias';

describe('preferencias', () => {
  it('sin nada guardado quedan las iniciales', () => {
    expect(leerTextos({})).toEqual(PREFERENCIAS_INICIALES);
  });
  it('lee booleanos y días válidos', () => {
    const p = leerTextos({ bienvenida: '1', avisarPendientes: '0', diasSinLiquidar: '15', limiteDeuda: '500' });
    expect(p.bienvenida).toBe(true);
    expect(p.avisarPendientes).toBe(false);
    expect(p.diasSinLiquidar).toBe(15);
    expect(p.limiteDeuda).toBe(500);
  });
  it('lee el aviso diario y su hora', () => {
    const p = leerTextos({ avisoDiario: '1', horaAviso: '8' });
    expect(p.avisoDiario).toBe(true);
    expect(p.horaAviso).toBe(8);
  });
  it('valores raros vuelven a los iniciales', () => {
    expect(leerTextos({ diasSinLiquidar: '3' }).diasSinLiquidar).toBe(7);
    expect(leerTextos({ limiteDeuda: '1' }).limiteDeuda).toBe(200);
  });
});

describe('diseño', () => {
  it('reparte el ancho en columnas con hueco', () => {
    expect(anchoCelda(700, 2, 20)).toBe(340);
    expect(anchoCelda(380, 1)).toBe(380);
  });
});
