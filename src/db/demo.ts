import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { hoyISO, redondear } from '../lib/format';
import { aleatorio, ASIGNACIONES_DEMO, CHOFERES_DEMO, FLOTAS_DEMO, GASTOS_DEMO, VEHICULOS_DEMO } from '../lib/demo';
import { guardarAjuste } from './ajustes';
import { cerrarLiquidacion } from './liquidaciones';

const diaSemana = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const lunesDe = (iso: string) => sumarDias(iso, -((diaSemana(iso) + 6) % 7));

/**
 * Siembra la flota de demostración: 5 vehículos, 6 choferes, asignaciones por turno, entregas de los
 * últimos dos meses (con faltantes, sobrantes y domingos libres), gastos, adelantos, pagos y
 * liquidaciones semanales cerradas. Las fechas salen de hoy, así los datos se ven siempre actuales.
 * Hoy quedan dos entregas pendientes para mostrar los avisos.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM vehiculos');
  if ((ya?.n ?? 0) > 0) return;
  const r = aleatorio(20261224);
  const ahora = new Date().toISOString();
  const asignaciones: { id: number; conductor: number; vehiculo: number; desde: string; hasta: string | null }[] = [];

  await db.withTransactionAsync(async () => {
    await guardarAjuste(db, 'flota_nombre', FLOTAS_DEMO.demo);
    const vehiculos: number[] = [];
    for (const v of VEHICULOS_DEMO) {
      const res = await db.runAsync(
        'INSERT INTO vehiculos (placa, modelo, anio, tipo, color, cuota, seguro_vence, revision_vence, favorito, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        v.placa,
        v.modelo,
        v.anio,
        v.tipo,
        v.color,
        v.cuota,
        v.seguroEn != null ? sumarDias(hoy, v.seguroEn) : null,
        v.revisionEn != null ? sumarDias(hoy, v.revisionEn) : null,
        v.favorito ? 1 : 0,
        ahora,
      );
      vehiculos.push(res.lastInsertRowId);
    }
    const choferes: number[] = [];
    for (const c of CHOFERES_DEMO) {
      const res = await db.runAsync('INSERT INTO conductores (nombre, telefono, documento, activo, creado_en) VALUES (?, ?, ?, ?, ?)', c.nombre, c.telefono, c.documento, c.activo === false ? 0 : 1, ahora);
      choferes.push(res.lastInsertRowId);
    }
    for (const a of ASIGNACIONES_DEMO) {
      const desde = sumarDias(hoy, -a.desde);
      const hasta = a.hasta != null ? sumarDias(hoy, -a.hasta) : null;
      const res = await db.runAsync(
        'INSERT INTO asignaciones (vehiculo_id, conductor_id, turno, modalidad, cuota, porcentaje_conductor, desde, hasta) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        vehiculos[a.v],
        choferes[a.c],
        a.turno,
        a.modalidad,
        a.cuota,
        a.porcentaje ?? 50,
        desde,
        hasta,
      );
      asignaciones.push({ id: res.lastInsertRowId, conductor: choferes[a.c], vehiculo: vehiculos[a.v], desde, hasta });
      // Entregas diarias: domingo libre; hoy quedan pendientes las de los turnos de noche y del micro.
      const fin = hasta ?? hoy;
      for (let f = desde; f <= fin; f = sumarDias(f, 1)) {
        if (f === hoy && (a.turno === 'noche' || a.modalidad === 'porcentaje')) continue;
        const libre = diaSemana(f) === 0 || r() < 0.04;
        let producido: number | null = null;
        let pactado = a.cuota;
        if (a.modalidad === 'porcentaje') {
          producido = Math.round(380 + r() * 220);
          pactado = redondear(producido * (1 - (a.porcentaje ?? 50) / 100));
        }
        const azar = r();
        const entregado = libre ? 0 : azar < a.cumple ? pactado : azar < a.cumple + 0.08 ? pactado + 10 : redondear(pactado - (10 + Math.round(r() * 5) * 10));
        await db.runAsync(
          'INSERT INTO entregas (asignacion_id, fecha, pactado, entregado, producido, libre, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          res.lastInsertRowId,
          f,
          libre ? 0 : pactado,
          Math.max(0, entregado),
          libre ? null : producido,
          libre ? 1 : 0,
          r() < 0.5 ? 'marco' : 'lucia',
          ahora,
        );
      }
    }
    // Gastos repartidos en el tiempo por vehículo.
    for (const [vi, vid] of vehiculos.entries()) {
      for (const [categoria, base, chofer, cada] of GASTOS_DEMO) {
        for (let d = 2 + vi; d < 62; d += cada + vi) {
          const fecha = sumarDias(hoy, -d);
          const asig = asignaciones.find((a) => a.vehiculo === vid && a.desde <= fecha && (!a.hasta || a.hasta >= fecha));
          if (chofer && !asig) continue;
          const monto = redondear(base * (0.85 + r() * 0.3));
          await db.runAsync(
            "INSERT INTO movimientos (vehiculo_id, conductor_id, tipo, categoria, monto, a_cargo_conductor, nota, comprobante, fecha, registrado_por, creado_en) VALUES (?, ?, 'gasto', ?, ?, ?, ?, ?, ?, 'marco', ?)",
            vid,
            asig?.conductor ?? null,
            categoria,
            monto,
            chofer ? 1 : 0,
            categoria === 'multas' ? 'Estacionar en lugar prohibido' : null,
            categoria === 'combustible' ? null : `F-${vi}${d}${categoria.slice(0, 2).toUpperCase()}`,
            fecha,
            ahora,
          );
        }
      }
    }
    // Adelantos, una deuda por un daño y pagos.
    const saldos: [number, 'adelanto' | 'deuda' | 'pago', number, number, string | null][] = [
      [0, 'adelanto', 200, 18, 'Para la escuela de los hijos'],
      [0, 'pago', 100, 9, null],
      [1, 'adelanto', 150, 25, null],
      [1, 'pago', 150, 12, null],
      [2, 'deuda', 120, 15, 'Espejo roto'],
      [4, 'adelanto', 80, 6, null],
      [5, 'adelanto', 300, 40, null],
      [5, 'pago', 100, 22, 'Pagó antes de dejar el vehículo'],
    ];
    for (const [ci, tipo, monto, dias, nota] of saldos) {
      await db.runAsync("INSERT INTO saldos (conductor_id, tipo, monto, fecha, nota, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, 'marco', ?)", choferes[ci], tipo, monto, sumarDias(hoy, -dias), nota, ahora);
    }
    await db.runAsync(
      "INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en, autor) VALUES ('Una idea', 'Sería bueno poder ver el kilometraje de cada vehículo en su ficha.', 'en_revision', ?, ?, 'Lucía Vaca')",
      ahora,
      ahora,
    );
  });
  // Liquidaciones semanales cerradas (lunes a domingo) de las semanas pasadas; la actual queda abierta.
  const lunesActual = lunesDe(hoy);
  for (const ci of [0, 1, 3, 4]) {
    for (let semana = 6; semana >= 1; semana--) {
      const desde = sumarDias(lunesActual, -7 * semana);
      // A Luis (moto) le falta liquidar las últimas dos semanas: aparece en Avisos.
      if (ci === 4 && semana <= 2) continue;
      try {
        await cerrarLiquidacion(db, asignaciones[ci].conductor, desde, sumarDias(desde, 6), 'todos', 'marco');
      } catch {
        // Sin movimientos esa semana: no hay liquidación.
      }
    }
  }
}
