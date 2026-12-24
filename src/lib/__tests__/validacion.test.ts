import { NOMBRE_ROL, puede, validarClave, validarUsuario } from '../roles';
import { validarMonto, validarNombre } from '../validacion';

describe('formularios', () => {
  it('nombre obligatorio', () => {
    expect(validarNombre('')).toBe('Completa este campo');
    expect(validarNombre('A')).toBe('Usa al menos 2 caracteres');
    expect(validarNombre('Ana Rojas')).toBeNull();
  });

  it('monto mayor a cero (RB-02)', () => {
    expect(validarMonto('')).toEqual({ error: 'Completa este campo' });
    expect(validarMonto('0')).toEqual({ error: 'El monto tiene que ser mayor a cero' });
    expect(validarMonto('x')).toEqual({ error: 'Escribe un número, por ejemplo 25,50' });
    expect(validarMonto('25,5')).toEqual({ valor: 25.5 });
  });
});

describe('roles', () => {
  it('el dueño hace todo; el encargado registra y liquida; el chofer solo mira', () => {
    expect(puede('dueno', 'ver_ganancia')).toBe(true);
    expect(puede('encargado', 'registrar')).toBe(true);
    expect(puede('encargado', 'liquidar')).toBe(true);
    expect(puede('encargado', 'borrar')).toBe(false);
    expect(puede('encargado', 'ver_ganancia')).toBe(false);
    expect(puede('chofer', 'registrar')).toBe(false);
    expect(puede(null, 'registrar')).toBe(false);
    expect(NOMBRE_ROL.dueno).toBe('Dueño de la flota');
  });

  it('usuario y contraseña', () => {
    expect(validarUsuario('ro')).toBe('Usa al menos 3 caracteres');
    expect(validarUsuario('doña rosa')).toMatch(/Solo letras/);
    expect(validarUsuario('rosa')).toBeNull();
    expect(validarClave('123')).toBe('Usa al menos 6 caracteres');
    expect(validarClave('flota123')).toBeNull();
  });
});
