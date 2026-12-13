# AutoCuenta: propuesta comercial

**Propuesta de valor:** Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.

**Cliente objetivo:** Dueños de taxis, micros y motos de reparto.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Vehículos y choferes
- [ ] Cada vehículo tiene chofer asignado y su historial.

### P-02 Entrega diaria
- [ ] Registro lo entregado y la diferencia con lo pactado.

### P-03 Gastos
- [ ] Los gastos se descuentan según quién los asume.

### P-04 Deudas y adelantos
- [ ] El saldo del chofer arrastra lo no entregado.

### P-05 Comprobante de liquidación
- [ ] Comparto un PDF con entregas, descuentos y saldo.

### P-06 Ganancia por vehículo
- [ ] Ganancia igual a entregas menos gastos del dueño.

## Servidor
Ninguna función planificada requiere servidor.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que dueños de taxis, micros y motos de reparto tengan este problema y paguen por resolverlo.
