# Plan de desarrollo — AutoCuenta

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usa los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Prueba en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 7 | 11 | 15 |
| 3 | Diferenciador | 8 | 19 | 15 |
| 4 | Piloto y lanzamiento | 12 | 31 | 8 |

Total: **31 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 7 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Vehículos y choferes), HU-02 (Entrega diaria), HU-03 (Gastos).

### HU-01 — Vehículos y choferes

**Como** dueño de los vehículos **quiero** vehículos y choferes **para** saber quién maneja qué.

- **Datos sugeridos:** `choferes(nombre, telefono), asignaciones(vehiculo_id, chofer_id, desde, hasta)`
- **Pantalla:** Fichas de vehículo y chofer
- **Caso borde:** Un vehículo no tiene dos choferes a la vez

**Tareas**
- [x] **F2-T1** Datos (choferes(nombre, telefono), asignaciones(vehiculo_id, chofer_id, desde, hasta)) con migración y consultas (3.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un vehículo no tiene dos choferes a la vez» (4.5 h)
- [x] **F2-T3** Pantalla (Fichas de vehículo y chofer) (6.5 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando asigno un chofer a un vehículo, entonces queda el historial de asignaciones.
- [x] Caso borde: Un vehículo no tiene dos choferes a la vez.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Entrega diaria

**Como** dueño de los vehículos **quiero** entrega diaria **para** controlar lo que entrega cada chofer.

- **Datos sugeridos:** `entregas(asignacion_id, fecha, pactado, entregado)`
- **Pantalla:** Carga del día
- **Caso borde:** Un día libre se marca y no genera deuda

**Tareas**
- [x] **F2-T6** Datos (entregas(asignacion_id, fecha, pactado, entregado)) con migración y consultas (2.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un día libre se marca y no genera deuda» (3 h)
- [x] **F2-T8** Pantalla (Carga del día) (4 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro la entrega del día, entonces veo la diferencia con lo pactado.
- [x] Caso borde: Un día libre se marca y no genera deuda.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Gastos

**Como** dueño de los vehículos **quiero** gastos **para** repartir bien los costos.

- **Datos sugeridos:** `gastos(vehiculo_id, monto, asume)`
- **Pantalla:** Gastos del vehículo
- **Caso borde:** No se descuenta dos veces el mismo gasto

**Tareas**
- [x] **F2-T11** Datos (gastos(vehiculo_id, monto, asume)) con migración y consultas (2.5 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «No se descuenta dos veces el mismo gasto» (3 h)
- [x] **F2-T13** Pantalla (Gastos del vehículo) (4 h)
- [x] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro un gasto y quién lo asume, entonces se descuenta del dueño o del chofer.
- [x] Caso borde: No se descuenta dos veces el mismo gasto.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: queda el historial de asignaciones.
- [x] HU-02: veo la diferencia con lo pactado.
- [x] HU-03: se descuenta del dueño o del chofer.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 8 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Deudas y adelantos), HU-05 (Comprobante de liquidación), HU-06 (Ganancia por vehículo).

### HU-04 — Deudas y adelantos

**Como** dueño de los vehículos **quiero** deudas y adelantos **para** llevar el saldo de cada chofer.

- **Datos sugeridos:** `saldos(chofer_id, tipo, monto, fecha)`
- **Pantalla:** Cuenta del chofer
- **Caso borde:** Un pago no supera la deuda

**Tareas**
- [x] **F3-T1** Datos (saldos(chofer_id, tipo, monto, fecha)) con migración y consultas (3.5 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un pago no supera la deuda» (4.5 h)
- [x] **F3-T3** Pantalla (Cuenta del chofer) (6.5 h)
- [x] **F3-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando hay faltante o doy un adelanto, entonces el saldo se acumula hasta pagarse.
- [x] Caso borde: Un pago no supera la deuda.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Comprobante de liquidación

**Como** dueño de los vehículos **quiero** comprobante de liquidación **para** cerrar cuentas sin discusión.

- **Datos sugeridos:** `liquidaciones(chofer_id, desde, hasta, total)`
- **Pantalla:** Vista previa y compartir
- **Caso borde:** Un período ya liquidado no se vuelve a sumar

**Tareas**
- [x] **F3-T6** Datos (liquidaciones(chofer_id, desde, hasta, total)) con migración y consultas (3.5 h)
- [x] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un período ya liquidado no se vuelve a sumar» (4.5 h)
- [x] **F3-T8** Pantalla (Vista previa y compartir) (6.5 h)
- [x] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando genero la liquidación del período, entonces sale un PDF con entregas, descuentos y saldo.
- [x] Caso borde: Un período ya liquidado no se vuelve a sumar.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-06 — Ganancia por vehículo

**Como** dueño de los vehículos **quiero** ganancia por vehículo **para** decidir qué vehículo conviene.

- **Datos sugeridos:** `consulta de entregas y gastos`
- **Pantalla:** Ranking de vehículos
- **Caso borde:** Un vehículo sin movimientos muestra cero

**Tareas**
- [x] **F3-T11** Datos (consulta de entregas y gastos) con migración y consultas (2.5 h)
- [x] **F3-T12** Reglas en src/lib/ con pruebas, incluido el caso «Un vehículo sin movimientos muestra cero» (3 h)
- [x] **F3-T13** Pantalla (Ranking de vehículos) (4 h)
- [x] **F3-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T15** Verificación manual de HU-06 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro el reporte mensual, entonces ganancia es entregas menos gastos del dueño.
- [x] Caso borde: Un vehículo sin movimientos muestra cero.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: el saldo se acumula hasta pagarse.
- [x] HU-05: sale un PDF con entregas, descuentos y saldo.
- [x] HU-06: ganancia es entregas menos gastos del dueño.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [x] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [x] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [x] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Vehículos y choferes: datos (choferes(nombre, telefono), asignaciones(vehiculo_id, chofer_id, desde, hasta)) con migración y consultas (3.5 h); `F2-T2` Vehículos y choferes: reglas en src/lib/ con pruebas, incluido el caso «Un vehículo no tiene dos choferes a la vez» (2.5 h).
- **Día 6:** `F2-T2` Vehículos y choferes: reglas en src/lib/ con pruebas, incluido el caso «Un vehículo no tiene dos choferes a la vez» (2 h); `F2-T3` Vehículos y choferes: pantalla (Fichas de vehículo y chofer) (4 h).
- **Día 7:** `F2-T3` Vehículos y choferes: pantalla (Fichas de vehículo y chofer) (2.5 h); `F2-T4` Vehículos y choferes: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Vehículos y choferes: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Vehículos y choferes: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Entrega diaria: datos (entregas(asignacion_id, fecha, pactado, entregado)) con migración y consultas (2.5 h); `F2-T7` Entrega diaria: reglas en src/lib/ con pruebas, incluido el caso «Un día libre se marca y no genera deuda» (3 h).
- **Día 9:** `F2-T8` Entrega diaria: pantalla (Carga del día) (4 h); `F2-T9` Entrega diaria: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T10` Entrega diaria: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 10:** `F2-T11` Gastos: datos (gastos(vehiculo_id, monto, asume)) con migración y consultas (2.5 h); `F2-T12` Gastos: reglas en src/lib/ con pruebas, incluido el caso «No se descuenta dos veces el mismo gasto» (3 h); `F2-T13` Gastos: pantalla (Gastos del vehículo) (0.5 h).
- **Día 11:** `F2-T13` Gastos: pantalla (Gastos del vehículo) (3.5 h); `F2-T14` Gastos: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Gastos: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Deudas y adelantos: datos (saldos(chofer_id, tipo, monto, fecha)) con migración y consultas (0.5 h).

### Fase 3 — Diferenciador
- **Día 12:** `F3-T1` Deudas y adelantos: datos (saldos(chofer_id, tipo, monto, fecha)) con migración y consultas (3 h); `F3-T2` Deudas y adelantos: reglas en src/lib/ con pruebas, incluido el caso «Un pago no supera la deuda» (3 h).
- **Día 13:** `F3-T2` Deudas y adelantos: reglas en src/lib/ con pruebas, incluido el caso «Un pago no supera la deuda» (1.5 h); `F3-T3` Deudas y adelantos: pantalla (Cuenta del chofer) (4.5 h).
- **Día 14:** `F3-T3` Deudas y adelantos: pantalla (Cuenta del chofer) (2 h); `F3-T4` Deudas y adelantos: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T5` Deudas y adelantos: verificación manual de HU-04 en un teléfono y CHANGELOG (2 h).
- **Día 15:** `F3-T6` Comprobante de liquidación: datos (liquidaciones(chofer_id, desde, hasta, total)) con migración y consultas (3.5 h); `F3-T7` Comprobante de liquidación: reglas en src/lib/ con pruebas, incluido el caso «Un período ya liquidado no se vuelve a sumar» (2.5 h).
- **Día 16:** `F3-T7` Comprobante de liquidación: reglas en src/lib/ con pruebas, incluido el caso «Un período ya liquidado no se vuelve a sumar» (2 h); `F3-T8` Comprobante de liquidación: pantalla (Vista previa y compartir) (4 h).
- **Día 17:** `F3-T8` Comprobante de liquidación: pantalla (Vista previa y compartir) (2.5 h); `F3-T9` Comprobante de liquidación: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Comprobante de liquidación: verificación manual de HU-05 en un teléfono y CHANGELOG (1.5 h).
- **Día 18:** `F3-T10` Comprobante de liquidación: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h); `F3-T11` Ganancia por vehículo: datos (consulta de entregas y gastos) con migración y consultas (2.5 h); `F3-T12` Ganancia por vehículo: reglas en src/lib/ con pruebas, incluido el caso «Un vehículo sin movimientos muestra cero» (3 h).
- **Día 19:** `F3-T13` Ganancia por vehículo: pantalla (Ranking de vehículos) (4 h); `F3-T14` Ganancia por vehículo: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T15` Ganancia por vehículo: verificación manual de HU-06 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribe primero la prueba de la lógica, después el código.
3. Prueba en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reduce al caso mínimo y anota lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
