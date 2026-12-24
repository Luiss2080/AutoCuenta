import { listarChoferes } from '../choferes';
import { guardarChofer } from '../choferes';
import { guardarVehiculo, listarVehiculos } from '../vehiculos';
import { baseEnMemoria } from '../pruebas/memoria';

const vehiculo = (i: number) => ({ placa: `${1000 + i}ABC`, modelo: 'Sedán', anio: 2018, tipo: 'taxi', color: null, cuota: 150, seguro_vence: null, revision_vence: null, nota: null });

describe('flota grande (1.000 vehículos y choferes)', () => {
  it('lista vehículos y choferes con su saldo rápido', async () => {
    const db = baseEnMemoria();
    for (let i = 1; i <= 1000; i++) {
      const v = await guardarVehiculo(db, vehiculo(i));
      const c = await guardarChofer(db, { nombre: `Chofer ${i}`, telefono: null, documento: null, nota: null });
      await db.runAsync("INSERT INTO asignaciones (vehiculo_id, conductor_id, turno, modalidad, cuota, desde) VALUES (?, ?, 'completo', 'cuota', 150, '2026-12-01')", v, c);
      if (i % 2) await db.runAsync("INSERT INTO entregas (asignacion_id, fecha, pactado, entregado, creado_en) VALUES (?, '2026-12-20', 150, 100, 'x')", i);
    }
    const inicio = Date.now();
    const [vs, cs] = await Promise.all([listarVehiculos(db, '2026-12-24', '2026-12-01'), listarChoferes(db, '2026-12-24')]);
    expect(vs).toHaveLength(1000);
    expect(cs.filter((c) => c.saldo === 50)).toHaveLength(500);
    expect(Date.now() - inicio).toBeLessThan(5000);
  }, 60000);
});
