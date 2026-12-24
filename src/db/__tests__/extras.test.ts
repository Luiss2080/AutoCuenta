import { sembrarDemo } from '../demo';
import { vaciarFlota } from '../extras';
import { baseEnMemoria } from '../pruebas/memoria';

describe('vaciar la flota (privacidad)', () => {
  it('borra vehículos, choferes y movimientos pero conserva los ajustes', async () => {
    const db = baseEnMemoria();
    await sembrarDemo(db, '2026-12-24');
    await db.runAsync("INSERT OR REPLACE INTO ajustes (clave, valor) VALUES ('flota_nombre', 'Flota Antelo')");
    await vaciarFlota(db);
    for (const t of ['vehiculos', 'conductores', 'asignaciones', 'entregas', 'movimientos', 'saldos', 'liquidaciones', 'reclamos']) {
      const fila = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`);
      expect(fila?.n).toBe(0);
    }
    const ajuste = await db.getFirstAsync<{ valor: string }>("SELECT valor FROM ajustes WHERE clave = 'flota_nombre'");
    expect(ajuste?.valor).toBe('Flota Antelo');
  });
});
