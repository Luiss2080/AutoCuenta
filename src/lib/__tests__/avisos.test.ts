import { generarAvisos } from '../avisos';
import { enlaceWhatsApp, motivoSinWhatsApp, mostrarTelefono, normalizarTelefono, validarTelefono } from '../telefono';

describe('avisos de la flota', () => {
  const base = { hoy: '2026-12-24', pendientes: [], choferes: [], vehiculosSinChofer: [], vencimientos: [], limiteDeuda: 200, diasSinLiquidar: 7 };
  it('sin datos no hay avisos', () => {
    expect(generarAvisos(base)).toEqual([]);
  });
  it('avisa entregas pendientes, deudas altas, vehículos sin chofer, vencimientos y períodos sin liquidar', () => {
    const a = generarAvisos({
      ...base,
      pendientes: [{ asignacion_id: 1, chofer: 'Juan', placa: '111AAA' }],
      choferes: [{ id: 1, nombre: 'Juan', saldo: 250, ultima_liquidacion: '2026-12-10', primera_entrega: '2026-12-01' }],
      vehiculosSinChofer: [{ id: 2, placa: '222BBB' }],
      vencimientos: [
        { id: 1, placa: '111AAA', que: 'seguro', fecha: '2026-12-28' },
        { id: 1, placa: '111AAA', que: 'revisión técnica', fecha: '2027-06-01' },
      ],
    });
    expect(a.map((x) => x.tipo).sort()).toEqual(['deuda_alta', 'entrega_pendiente', 'sin_chofer', 'sin_liquidar', 'vencimiento']);
    expect(a[0].urgente).toBe(true);
    expect(a.find((x) => x.tipo === 'vencimiento')?.titulo).toBe('El seguro de 111AAA vence en 4 días');
  });
  it('usa el artículo correcto en los vencimientos', () => {
    const a = generarAvisos({ ...base, vencimientos: [{ id: 1, placa: '111AAA', que: 'revisión técnica', fecha: '2026-12-21' }] });
    expect(a[0].titulo).toBe('Venció la revisión técnica de 111AAA');
  });
});

describe('teléfono y WhatsApp', () => {
  it('normaliza y valida', () => {
    expect(normalizarTelefono('7123-4567')).toBe('59171234567');
    expect(validarTelefono('123')).not.toBeNull();
    expect(validarTelefono('')).toBeNull();
    expect(mostrarTelefono('71234567')).toBe('+591 712 34567');
    expect(enlaceWhatsApp('59171234567', 'Hola Juan')).toBe('https://wa.me/59171234567?text=Hola%20Juan');
    expect(motivoSinWhatsApp({ nombre: 'Juan', telefono: null })).toContain('Falta el teléfono');
  });
});
