# Especificación de la propuesta — AutoCuenta

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.

**Cliente objetivo:** Dueños de taxis, micros y motos de reparto. **Usuario principal:** dueño de los vehículos.

**Problema (por validar):** hoy no pueden saber quién maneja qué; ni controlar lo que entrega cada chofer; ni repartir bien los costos, o lo hacen a mano.

## 2. Alcance
### Incluido
- Vehículos y choferes
- Entrega diaria
- Gastos
- Deudas y adelantos
- Comprobante de liquidación
- Ganancia por vehículo

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Un vehículo no tiene dos choferes a la vez.
- **RP-02** Un día libre se marca y no genera deuda.
- **RP-03** No se descuenta dos veces el mismo gasto.
- **RP-04** Un pago no supera la deuda.
- **RP-05** Un período ya liquidado no se vuelve a sumar.
- **RP-06** Un vehículo sin movimientos muestra cero.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Vehículos y choferes
**Como** dueño de los vehículos **quiero** vehículos y choferes **para** saber quién maneja qué.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando asigno un chofer a un vehículo, entonces queda el historial de asignaciones.
- [x] Caso borde: Un vehículo no tiene dos choferes a la vez.

### HU-02 — Entrega diaria
**Como** dueño de los vehículos **quiero** entrega diaria **para** controlar lo que entrega cada chofer.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando registro la entrega del día, entonces veo la diferencia con lo pactado.
- [x] Caso borde: Un día libre se marca y no genera deuda.

### HU-03 — Gastos
**Como** dueño de los vehículos **quiero** gastos **para** repartir bien los costos.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando registro un gasto y quién lo asume, entonces se descuenta del dueño o del chofer.
- [x] Caso borde: No se descuenta dos veces el mismo gasto.

### HU-04 — Deudas y adelantos
**Como** dueño de los vehículos **quiero** deudas y adelantos **para** llevar el saldo de cada chofer.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando hay faltante o doy un adelanto, entonces el saldo se acumula hasta pagarse.
- [x] Caso borde: Un pago no supera la deuda.

### HU-05 — Comprobante de liquidación
**Como** dueño de los vehículos **quiero** comprobante de liquidación **para** cerrar cuentas sin discusión.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando genero la liquidación del período, entonces sale un PDF con entregas, descuentos y saldo.
- [x] Caso borde: Un período ya liquidado no se vuelve a sumar.

### HU-06 — Ganancia por vehículo
**Como** dueño de los vehículos **quiero** ganancia por vehículo **para** decidir qué vehículo conviene.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando abro el reporte mensual, entonces ganancia es entregas menos gastos del dueño.
- [x] Caso borde: Un vehículo sin movimientos muestra cero.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Fichas de vehículo y chofer |
| HU-02 | Carga del día |
| HU-03 | Gastos del vehículo |
| HU-04 | Cuenta del chofer |
| HU-05 | Vista previa y compartir |
| HU-06 | Ranking de vehículos |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisa las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `choferes(nombre, telefono), asignaciones(vehiculo_id, chofer_id, desde, hasta)` |
| HU-02 | `entregas(asignacion_id, fecha, pactado, entregado)` |
| HU-03 | `gastos(vehiculo_id, monto, asume)` |
| HU-04 | `saldos(chofer_id, tipo, monto, fecha)` |
| HU-05 | `liquidaciones(chofer_id, desde, hasta, total)` |
| HU-06 | `consulta de entregas y gastos` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
