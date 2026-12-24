import { leerHoraAviso, textoAvisoDiario } from '../avisoDiario';

describe('aviso diario', () => {
  it('sin pendientes invita a registrar', () => {
    expect(textoAvisoDiario([]).titulo).toBe('Tu flota está al día');
  });
  it('resume lo pendiente sin nombres de choferes', () => {
    const t = textoAvisoDiario([{ tipo: 'entrega_pendiente' }, { tipo: 'entrega_pendiente' }, { tipo: 'deuda_alta' }, { tipo: 'vencimiento' }]);
    expect(t.titulo).toBe('Para revisar hoy');
    expect(t.cuerpo).toBe('Tienes 2 entregas pendientes, 1 chofer con deuda alta y 1 vencimiento cerca. Toca para ver los avisos.');
  });
  it('una sola clase de aviso', () => {
    expect(textoAvisoDiario([{ tipo: 'deuda_alta' }, { tipo: 'deuda_alta' }]).cuerpo).toBe('Tienes 2 choferes con deuda alta. Toca para ver los avisos.');
  });
  it('la hora guardada se valida', () => {
    expect(leerHoraAviso('8')).toBe(8);
    expect(leerHoraAviso('3')).toBe(20);
    expect(leerHoraAviso(undefined)).toBe(20);
  });
});
