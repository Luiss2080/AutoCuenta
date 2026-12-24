# Plan de pruebas — AutoCuenta

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Vehículos y choferes

**Pruebas unitarias sugeridas**
- Caso correcto: queda el historial de asignaciones.
- Caso borde: Un vehículo no tiene dos choferes a la vez.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, asigno un chofer a un vehículo | Queda el historial de asignaciones |
| CP-01b | Forzar el caso borde | Un vehículo no tiene dos choferes a la vez |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Entrega diaria

**Pruebas unitarias sugeridas**
- Caso correcto: veo la diferencia con lo pactado.
- Caso borde: Un día libre se marca y no genera deuda.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, registro la entrega del día | Veo la diferencia con lo pactado |
| CP-02b | Forzar el caso borde | Un día libre se marca y no genera deuda |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Gastos

**Pruebas unitarias sugeridas**
- Caso correcto: se descuenta del dueño o del chofer.
- Caso borde: No se descuenta dos veces el mismo gasto.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, registro un gasto y quién lo asume | Se descuenta del dueño o del chofer |
| CP-03b | Forzar el caso borde | No se descuenta dos veces el mismo gasto |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Deudas y adelantos

**Pruebas unitarias sugeridas**
- Caso correcto: el saldo se acumula hasta pagarse.
- Caso borde: Un pago no supera la deuda.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, hay faltante o doy un adelanto | El saldo se acumula hasta pagarse |
| CP-04b | Forzar el caso borde | Un pago no supera la deuda |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Comprobante de liquidación

**Pruebas unitarias sugeridas**
- Caso correcto: sale un PDF con entregas, descuentos y saldo.
- Caso borde: Un período ya liquidado no se vuelve a sumar.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, genero la liquidación del período | Sale un PDF con entregas, descuentos y saldo |
| CP-05b | Forzar el caso borde | Un período ya liquidado no se vuelve a sumar |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Ganancia por vehículo

**Pruebas unitarias sugeridas**
- Caso correcto: ganancia es entregas menos gastos del dueño.
- Caso borde: Un vehículo sin movimientos muestra cero.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, abro el reporte mensual | Ganancia es entregas menos gastos del dueño |
| CP-06b | Forzar el caso borde | Un vehículo sin movimientos muestra cero |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [x] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [x] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [x] Respaldo y restauración probados.
- [x] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
