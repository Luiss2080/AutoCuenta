# Cuentas de prueba

Solo existen en desarrollo (`__DEV__`): la app de producción no crea ninguna cuenta y el login no muestra el acceso rápido. En el login, la fila **Acceso rápido de prueba** rellena el usuario y la contraseña con un toque, sin entrar sola.

Todas usan la contraseña **`flota123`** (datos ficticios, guardados con hash y sal en el teléfono).

| Usuario | Rol | Flota | Qué ves |
| --- | --- | --- | --- |
| `marco` | Dueño | Flota Antelo (demo) | Todo: flota, entregas, gastos, liquidaciones, ganancia por vehículo, usuarios y respaldo |
| `lucia` | Encargada | Flota Antelo (demo) | Registra entregas, gastos, adelantos y pagos, y cierra liquidaciones. No ve la ganancia, no borra ni anula |
| `juan` | Chofer | Flota Antelo (demo) | Solo su cuenta: saldo, lo que falta liquidar, su vehículo, su libro y sus liquidaciones |
| `carla` | Dueña | Moto Envíos Rivero (vacía) | Flota sin datos, para ver los estados vacíos y el primer uso |

## Qué trae la flota de demostración

- 5 vehículos (taxis, micro, moto y camioneta) con cuota, color, seguro y revisión técnica; uno con el seguro por vencer.
- 6 choferes: dos comparten un taxi (turno día y turno noche), uno con modalidad por porcentaje en el micro y uno dado de baja.
- Unos dos meses de entregas con faltantes, sobrantes y domingos libres; hoy quedan dos entregas pendientes.
- Gastos de varias categorías (a cargo del dueño o del chofer), adelantos, otras deudas y pagos.
- Liquidaciones semanales cerradas, un chofer con dos semanas sin liquidar (genera aviso) y un reclamo.

Los datos se siembran una sola vez al abrir la flota `demo` (`src/db/demo.ts`, idempotente).
