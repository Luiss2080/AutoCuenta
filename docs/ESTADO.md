# Estado del código

## Ya funciona (24/12/2026)
- Login local con roles dueño, encargado y chofer; crear flota; bienvenida de 3 pasos; cuentas de prueba solo en desarrollo ([CREDENCIALES.md](CREDENCIALES.md)).
- Vehículos y choferes con fichas, asignación por turno (RP-01) y su historial: `app/vehiculos-y-choferes.tsx`, `app/detalle/[id].tsx`, `app/chofer/[id].tsx`, `app/asignar.tsx`.
- Entrega del día con diferencia en vivo y días libres (RP-02): `app/entrega-diaria.tsx`, `app/entrega.tsx`.
- Gastos con quién asume y control de duplicados (RP-03): `app/gastos.tsx`, `app/gasto.tsx`.
- Deudas, adelantos y pagos (RP-04): `app/deudas-y-adelantos.tsx`, `app/saldo.tsx`.
- Liquidación diaria, semanal, por turno o personalizada con cierre, PDF, WhatsApp y anulación (RP-05), arrastre de saldo a favor.
- Ganancia por vehículo con ranking, PDF y CSV (RP-06); estadísticas, historial con CSV, avisos, favoritos.
- Editar y borrar con confirmación; respaldo, restauración y vaciar la flota; tema claro u oscuro y tamaño de letra; celular y tablet.

Probado con pruebas automáticas y en la vista web. Falta probarlo en un teléfono Android real.

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Liquidación diaria y semanal con cierre
- [x] Arrastre de saldo a favor
- [x] Rentabilidad por vehículo
- [x] Exportar CSV
- [ ] Probar en un teléfono, APK y piloto

## Cómo empezar
```bash
npm install
npx expo start
```
