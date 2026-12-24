import { chocanTurnos, motivoChoqueAsignacion, normalizarPlaca, seSolapanFechas, validarAnio, validarFechaOpcional, validarPlaca, validarPorcentaje } from '../flota';

const vigente = { id: 1, vehiculo_id: 10, conductor_id: 100, turno: 'dia', desde: '2026-12-01', hasta: null };

describe('RP-01: un vehículo no tiene dos choferes a la vez', () => {
  it('impide otro chofer en el mismo turno', () => {
    const m = motivoChoqueAsignacion({ vehiculo_id: 10, conductor_id: 200, turno: 'dia', desde: '2026-12-20', hasta: null }, [vigente]);
    expect(m).toContain('Un vehículo no tiene dos choferes a la vez');
  });
  it('el turno completo choca con cualquier turno', () => {
    expect(motivoChoqueAsignacion({ vehiculo_id: 10, conductor_id: 200, turno: 'completo', desde: '2026-12-20', hasta: null }, [vigente])).not.toBeNull();
    expect(chocanTurnos('completo', 'noche')).toBe(true);
  });
  it('permite un chofer de noche si el de día ya está', () => {
    expect(motivoChoqueAsignacion({ vehiculo_id: 10, conductor_id: 200, turno: 'noche', desde: '2026-12-20', hasta: null }, [vigente])).toBeNull();
  });
  it('permite asignar si la anterior ya terminó', () => {
    const terminada = { ...vigente, hasta: '2026-12-10' };
    expect(motivoChoqueAsignacion({ vehiculo_id: 10, conductor_id: 200, turno: 'dia', desde: '2026-12-11', hasta: null }, [terminada])).toBeNull();
  });
  it('un chofer no maneja dos vehículos en el mismo turno', () => {
    expect(motivoChoqueAsignacion({ vehiculo_id: 11, conductor_id: 100, turno: 'dia', desde: '2026-12-20', hasta: null }, [vigente])).toContain('otro vehículo');
  });
  it('al editar no choca consigo misma', () => {
    expect(motivoChoqueAsignacion({ ...vigente }, [vigente])).toBeNull();
  });
  it('rangos abiertos se solapan', () => {
    expect(seSolapanFechas('2026-01-01', null, '2027-01-01', null)).toBe(true);
    expect(seSolapanFechas('2026-01-01', '2026-01-31', '2026-02-01', null)).toBe(false);
  });
});

describe('validaciones de la ficha', () => {
  it('placa', () => {
    expect(normalizarPlaca(' 2345 abc ')).toBe('2345ABC');
    expect(validarPlaca('')).toBe('Completa este campo');
    expect(validarPlaca('12')).toContain('entre 5 y 10');
    expect(validarPlaca('23*5ABC')).toContain('Usa solo');
    expect(validarPlaca('2345abc')).toBeNull();
  });
  it('año', () => {
    expect(validarAnio('', 2026)).toEqual({ valor: null });
    expect(validarAnio('18', 2026)).toHaveProperty('error');
    expect(validarAnio('2030', 2026)).toHaveProperty('error');
    expect(validarAnio('2018', 2026)).toEqual({ valor: 2018 });
  });
  it('porcentaje', () => {
    expect(validarPorcentaje('0')).toHaveProperty('error');
    expect(validarPorcentaje('100')).toHaveProperty('error');
    expect(validarPorcentaje('35,5')).toEqual({ valor: 35.5 });
  });
  it('fecha opcional', () => {
    expect(validarFechaOpcional('')).toEqual({ valor: null });
    expect(validarFechaOpcional('2027-02-30')).toHaveProperty('error');
    expect(validarFechaOpcional('2027-02-28')).toEqual({ valor: '2027-02-28' });
  });
});
