# Estado del código

## Ya funciona
- Listado y alta de vehículo: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con entregas del chofer, gastos y "liquidación acumulada del chofer": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Liquidación diaria y semanal con cierre
- [ ] Arrastre de saldo a favor
- [ ] Rentabilidad por vehículo
- [ ] Exportar CSV

## Cómo empezar
```bash
npm install
npx expo start
```
