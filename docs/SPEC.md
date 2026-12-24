# Especificación — AutoCuenta

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.

**Cliente objetivo:** Dueños de taxis, micros y motos de reparto. **Usuario principal:** dueño de los vehículos.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Saber quién maneja qué.
- Controlar lo que entrega cada chofer.
- Repartir bien los costos.
- Llevar el saldo de cada chofer.
- Cerrar cuentas sin discusión.
- Decidir qué vehículo conviene.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Vehículos y choferes.
- Entrega diaria.
- Gastos.
- Deudas y adelantos.
- Comprobante de liquidación.
- Ganancia por vehículo.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Un vehículo no tiene dos choferes a la vez.
- **RP-02** Un día libre se marca y no genera deuda.
- **RP-03** No se descuenta dos veces el mismo gasto.
- **RP-04** Un pago no supera la deuda.
- **RP-05** Un período ya liquidado no se vuelve a sumar.
- **RP-06** Un vehículo sin movimientos muestra cero.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Vehículos y choferes

**Como** dueño de los vehículos **quiero** vehículos y choferes **para** saber quién maneja qué.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando asigno un chofer a un vehículo, entonces queda el historial de asignaciones.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Un vehículo no tiene dos choferes a la vez».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Entrega diaria

**Como** dueño de los vehículos **quiero** entrega diaria **para** controlar lo que entrega cada chofer.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro la entrega del día, entonces veo la diferencia con lo pactado.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Un día libre se marca y no genera deuda».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Gastos

**Como** dueño de los vehículos **quiero** gastos **para** repartir bien los costos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro un gasto y quién lo asume, entonces se descuenta del dueño o del chofer.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «No se descuenta dos veces el mismo gasto».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Deudas y adelantos

**Como** dueño de los vehículos **quiero** deudas y adelantos **para** llevar el saldo de cada chofer.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando hay faltante o doy un adelanto, entonces el saldo se acumula hasta pagarse.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Un pago no supera la deuda».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Comprobante de liquidación

**Como** dueño de los vehículos **quiero** comprobante de liquidación **para** cerrar cuentas sin discusión.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando genero la liquidación del período, entonces sale un PDF con entregas, descuentos y saldo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Un período ya liquidado no se vuelve a sumar».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Ganancia por vehículo

**Como** dueño de los vehículos **quiero** ganancia por vehículo **para** decidir qué vehículo conviene.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro el reporte mensual, entonces ganancia es entregas menos gastos del dueño.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «Un vehículo sin movimientos muestra cero».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Fichas de vehículo y chofer.
- HU-02: Carga del día.
- HU-03: Gastos del vehículo.
- HU-04: Cuenta del chofer.
- HU-05: Vista previa y compartir.
- HU-06: Ranking de vehículos.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `vehiculos`, `conductores`, `asignaciones`, `movimientos`, `liquidaciones`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Un vehículo no tiene dos choferes a la vez.
- Un día libre se marca y no genera deuda.
- No se descuenta dos veces el mismo gasto.
- Un pago no supera la deuda.
- Un período ya liquidado no se vuelve a sumar.
- Un vehículo sin movimientos muestra cero.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **vehiculos**: tabla con placa, modelo, anio, activo.
- **conductores**: tabla con nombre, telefono, activo.
- **asignaciones**: tabla con vehiculo id, conductor id, desde, hasta, porcentaje conductor.
- **movimientos**: tabla con vehiculo id, conductor id, tipo, categoria, monto, a cargo conductor, nota, fecha.
- **liquidaciones**: tabla con conductor id, desde, hasta, total, cerrada.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Un vehículo no tiene dos choferes a la vez. |
| RP-02 | Un día libre se marca y no genera deuda. |
| RP-03 | No se descuenta dos veces el mismo gasto. |
| RP-04 | Un pago no supera la deuda. |
| RP-05 | Un período ya liquidado no se vuelve a sumar. |
| RP-06 | Un vehículo sin movimientos muestra cero. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Fichas de vehículo y chofer | choferes(nombre, telefono), asignaciones(vehiculo_id, chofer_id, desde, hasta) |
| HU-02 | RP-02 | Carga del día | entregas(asignacion_id, fecha, pactado, entregado) |
| HU-03 | RP-03 | Gastos del vehículo | gastos(vehiculo_id, monto, asume) |
| HU-04 | RP-04 | Cuenta del chofer | saldos(chofer_id, tipo, monto, fecha) |
| HU-05 | RP-05 | Vista previa y compartir | liquidaciones(chofer_id, desde, hasta, total) |
| HU-06 | RP-06 | Ranking de vehículos | consulta de entregas y gastos |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
