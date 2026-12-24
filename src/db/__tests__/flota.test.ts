import { asignar, asignacionesDeVehiculo, borrarAsignacion, terminarAsignacion } from '../asignaciones';
import { borrarChofer, guardarChofer, listarChoferes, MENSAJE_CHOFER_EXISTE, saldoChofer } from '../choferes';
import { sembrarDemo } from '../demo';
import { borrarEntrega, cargaDelDia, guardarEntrega, marcarLibresPendientes } from '../entregas';
import { borrarGasto, guardarGasto, registrarSaldo, revisarGasto } from '../gastos';
import { listarEventos } from '../historial';
import { anularLiquidacion, cerrarLiquidacion, vistaPrevia } from '../liquidaciones';
import { baseEnMemoria } from '../pruebas/memoria';
import { datosAvisos, gananciaDelMes, resumenDia } from '../reportes';
import { borrarVehiculo, guardarVehiculo, MENSAJE_PLACA_EXISTE } from '../vehiculos';

const HOY = '2026-12-24';
const vehiculo = (placa: string) => ({ placa, modelo: 'Sedán', anio: 2018, tipo: 'taxi', color: null, cuota: 150, seguro_vence: null, revision_vence: null, nota: null });
const chofer = (nombre: string) => ({ nombre, telefono: '71234567', documento: null, nota: null });
const entrega = (asignacion_id: number, fecha: string, entregado: number, libre = false) => ({ asignacion_id, fecha, pactado: 150, entregado, producido: null, libre, nota: null, usuario: 'marco' });

async function base() {
  const db = baseEnMemoria();
  const v1 = await guardarVehiculo(db, vehiculo('2345abc'));
  const v2 = await guardarVehiculo(db, vehiculo('9999XYZ'));
  const c1 = await guardarChofer(db, chofer('Juan Pérez'));
  const c2 = await guardarChofer(db, chofer('Ana Rojas'));
  const a1 = await asignar(db, { vehiculo_id: v1, conductor_id: c1, turno: 'dia', modalidad: 'cuota', cuota: 150, porcentaje: 50, desde: '2026-12-01' });
  return { db, v1, v2, c1, c2, a1 };
}

describe('HU-01 vehículos, choferes y asignaciones', () => {
  it('la placa y el nombre no se repiten', async () => {
    const { db } = await base();
    await expect(guardarVehiculo(db, vehiculo('2345ABC'))).rejects.toThrow(MENSAJE_PLACA_EXISTE);
    await expect(guardarChofer(db, chofer('juan pérez'))).rejects.toThrow(MENSAJE_CHOFER_EXISTE);
  });
  it('RP-01 en la base y reemplazo con historial', async () => {
    const { db, v1, c2, a1 } = await base();
    const nueva = { vehiculo_id: v1, conductor_id: c2, turno: 'dia', modalidad: 'cuota', cuota: 150, porcentaje: 50, desde: '2026-12-20' };
    await expect(asignar(db, nueva)).rejects.toThrow('Un vehículo no tiene dos choferes a la vez');
    await asignar(db, nueva, true);
    const historial = await asignacionesDeVehiculo(db, v1);
    expect(historial).toHaveLength(2);
    expect(historial.find((a) => a.id === a1)?.hasta).toBe('2026-12-19');
  });
  it('terminar y borrar asignaciones', async () => {
    const { db, a1 } = await base();
    await guardarEntrega(db, entrega(a1, '2026-12-10', 150), HOY);
    await expect(terminarAsignacion(db, a1, '2026-12-05')).rejects.toThrow('entregas después');
    await expect(borrarAsignacion(db, a1)).rejects.toThrow('ya tiene entregas');
    await terminarAsignacion(db, a1, '2026-12-15');
  });
});

describe('HU-02 a HU-04 entregas, gastos y saldo', () => {
  it('registra, corrige y calcula el saldo (faltante, día libre, gasto del chofer, adelanto y pago)', async () => {
    const { db, v1, c1, a1 } = await base();
    await guardarEntrega(db, entrega(a1, '2026-12-22', 120), HOY);
    await guardarEntrega(db, entrega(a1, '2026-12-22', 100), HOY);
    await guardarEntrega(db, entrega(a1, '2026-12-23', 0, true), HOY);
    expect(await saldoChofer(db, c1)).toBe(50);
    await expect(guardarEntrega(db, entrega(a1, '2026-12-30', 10), HOY)).rejects.toThrow('todavía no llegó');
    await expect(guardarEntrega(db, entrega(a1, '2026-11-30', 10), HOY)).rejects.toThrow('no tenía asignado');
    await guardarGasto(db, { vehiculo_id: v1, conductor_id: c1, categoria: 'lavado', monto: 20, a_cargo_conductor: true, nota: null, comprobante: 'F-1', fecha: '2026-12-22', usuario: 'marco' });
    await registrarSaldo(db, { conductor_id: c1, tipo: 'adelanto', monto: 30, fecha: '2026-12-23', nota: null, usuario: 'marco' }, HOY);
    expect(await saldoChofer(db, c1)).toBe(100);
    await expect(registrarSaldo(db, { conductor_id: c1, tipo: 'pago', monto: 150, fecha: HOY, nota: null, usuario: 'marco' }, HOY)).rejects.toThrow('Un pago no supera la deuda');
    await registrarSaldo(db, { conductor_id: c1, tipo: 'pago', monto: 100, fecha: HOY, nota: null, usuario: 'marco' }, HOY);
    expect(await saldoChofer(db, c1)).toBe(0);
  });
  it('RP-03: el mismo comprobante no se carga dos veces', async () => {
    const { db, v1 } = await base();
    const g = { vehiculo_id: v1, conductor_id: null, categoria: 'combustible', monto: 80, a_cargo_conductor: false, nota: null, comprobante: 'A-77', fecha: HOY, usuario: 'marco' };
    await guardarGasto(db, g);
    await expect(guardarGasto(db, { ...g, fecha: '2026-12-20' })).rejects.toThrow('No se descuenta dos veces el mismo gasto');
    expect((await revisarGasto(db, { ...g, comprobante: null })).tipo).toBe('confirmar');
  });
  it('la carga del día muestra pendientes y marca libres', async () => {
    const { db } = await base();
    expect((await cargaDelDia(db, HOY))[0].entrega).toBeNull();
    expect(await marcarLibresPendientes(db, HOY, 'marco', HOY)).toBe(1);
    expect((await cargaDelDia(db, HOY))[0].entrega?.libre).toBe(1);
  });
});

describe('HU-05 liquidación', () => {
  it('cierra, bloquea lo liquidado (RP-05) y anula', async () => {
    const { db, v1, c1, a1 } = await base();
    await guardarEntrega(db, entrega(a1, '2026-12-21', 100), HOY);
    const gasto = await guardarGasto(db, { vehiculo_id: v1, conductor_id: c1, categoria: 'multas', monto: 40, a_cargo_conductor: true, nota: null, comprobante: null, fecha: '2026-12-21', usuario: 'marco' });
    const previa = await vistaPrevia(db, c1, '2026-12-21', '2026-12-21', 'todos');
    expect(previa.calculo).toMatchObject({ faltante: 50, descuentos: 40, saldoFinal: 90 });
    const id = await cerrarLiquidacion(db, c1, '2026-12-21', '2026-12-21', 'todos', 'marco');
    await expect(cerrarLiquidacion(db, c1, '2026-12-20', '2026-12-22', 'todos', 'marco')).rejects.toThrow('Un período ya liquidado no se vuelve a sumar');
    await expect(borrarGasto(db, gasto)).rejects.toThrow('liquidación cerrada');
    await expect(guardarEntrega(db, entrega(a1, '2026-12-21', 150), HOY)).rejects.toThrow('liquidación cerrada');
    // La siguiente liquidación arrastra el saldo anterior.
    await guardarEntrega(db, entrega(a1, '2026-12-22', 160), HOY);
    expect((await vistaPrevia(db, c1, '2026-12-22', '2026-12-22', 'todos')).calculo).toMatchObject({ saldoAnterior: 90, sobrante: 10, saldoFinal: 80 });
    await anularLiquidacion(db, id);
    await borrarGasto(db, gasto);
    await expect(cerrarLiquidacion(db, c1, '2026-12-01', '2026-12-02', 'todos', 'marco')).rejects.toThrow('No hay nada para liquidar');
  });
});

describe('HU-06, inicio, avisos e historial', () => {
  it('ganancia del mes con RP-06 y resumen del día', async () => {
    const { db, v1, a1 } = await base();
    await guardarEntrega(db, entrega(a1, '2026-12-22', 150), HOY);
    await guardarGasto(db, { vehiculo_id: v1, conductor_id: null, categoria: 'combustible', monto: 50, a_cargo_conductor: false, nota: null, comprobante: null, fecha: '2026-12-22', usuario: 'marco' });
    const r = await gananciaDelMes(db, '2026-12-01');
    expect(r.map((f) => [f.placa, f.ganancia])).toEqual([['2345ABC', 100], ['9999XYZ', 0]]);
    const dia = await resumenDia(db, HOY);
    expect(dia).toMatchObject({ pendientes: 1, vehiculosActivos: 2, gananciaMes: 100 });
    const avisos = await datosAvisos(db, HOY, 100, 7);
    expect(avisos.pendientes).toHaveLength(1);
    expect(avisos.vehiculosSinChofer.map((v) => v.placa)).toEqual(['9999XYZ']);
    expect(await listarEventos(db, { filtro: 'todos', limite: 10 })).toHaveLength(2);
    expect(await listarEventos(db, { filtro: 'gastos', texto: '2345', limite: 10 })).toHaveLength(1);
  });
  it('borrar chofer y vehículo con sus datos', async () => {
    const { db, v1, c1, a1 } = await base();
    await guardarEntrega(db, entrega(a1, '2026-12-22', 150), HOY);
    await borrarChofer(db, c1);
    expect((await listarChoferes(db, HOY)).map((c) => c.nombre)).toEqual(['Ana Rojas']);
    await borrarVehiculo(db, v1);
    expect(await cargaDelDia(db, HOY)).toHaveLength(0);
    await expect(borrarEntrega(db, 999)).resolves.toBeUndefined();
  });
  it('la flota de demostración se siembra una sola vez y tiene de todo', async () => {
    const db = baseEnMemoria();
    await sembrarDemo(db, HOY);
    await sembrarDemo(db, HOY);
    const n = async (t: string) => (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`))?.n;
    expect(await n('vehiculos')).toBe(5);
    expect(await n('liquidaciones')).toBeGreaterThan(10);
    expect((await resumenDia(db, HOY)).pendientes).toBe(2);
  }, 30000);
});
