import type { SQLiteDatabase } from 'expo-sqlite';

import { CUENTAS_DEMO, FLOTAS_DEMO } from '../lib/demo';
import { guardarAjuste, leerAjuste } from './ajustes';
import { buscarUsuario, crearUsuario } from './cuentas';
import { sembrarDemo } from './demo';
import { migrarBaseDeDatos, migrarCuentas } from './index';

/** Prepara la base de cuentas al abrir la app: migra y, en desarrollo, crea las cuentas de demostración. */
export async function prepararCuentas(db: SQLiteDatabase): Promise<void> {
  await migrarCuentas(db);
  if (__DEV__) {
    for (const c of CUENTAS_DEMO) {
      if (!(await buscarUsuario(db, c.usuario))) await crearUsuario(db, c);
    }
  }
}

/** Prepara la base de una flota: migra, guarda el nombre de una flota recién creada y siembra la de demostración. */
export async function prepararFlota(db: SQLiteDatabase, flota: string, nombreNuevo?: string | null): Promise<void> {
  await migrarBaseDeDatos(db);
  if (flota === 'demo') await sembrarDemo(db);
  if (!(await leerAjuste(db, 'flota_nombre'))) {
    const nombre = nombreNuevo?.trim() || FLOTAS_DEMO[flota];
    if (nombre) await guardarAjuste(db, 'flota_nombre', nombre);
  }
}
