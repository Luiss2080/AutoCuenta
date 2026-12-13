#!/usr/bin/env bash
# Crea los issues del plan de AutoCuenta. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Vehículos y choferes" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada vehículo tiene chofer asignado y su historial. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Entrega diaria" --body "Fase 2: Núcleo de la propuesta. Criterio: Registro lo entregado y la diferencia con lo pactado. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Gastos" --body "Fase 2: Núcleo de la propuesta. Criterio: Los gastos se descuentan según quién los asume. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Deudas y adelantos" --body "Fase 3: Diferenciador. Criterio: El saldo del chofer arrastra lo no entregado. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Comprobante de liquidación" --body "Fase 3: Diferenciador. Criterio: Comparto un PDF con entregas, descuentos y saldo. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Ganancia por vehículo" --body "Fase 3: Diferenciador. Criterio: Ganancia igual a entregas menos gastos del dueño. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
