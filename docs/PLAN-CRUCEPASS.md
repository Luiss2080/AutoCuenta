# Plan CrucePass — AutoCuenta

Objetivo: llevar la plantilla base (lista, alta y detalle) a una app completa con la fórmula visual de CrucePass y
todas las funciones de PROPUESTA, SPEC, PLANNING, ROADMAP, BACKLOG, PANTALLAS, DATOS, PRUEBAS, PLAN y ESTADO.
Color de marca: ámbar taxi `#EAB308` con ámbar profundo `#A16207` y grafito `#1C1917` (ver `src/theme.ts`).

## Roles y cuentas (login local con hash y sal)

| Rol | Qué hace |
|---|---|
| Dueño | Todo: flota, choferes, asignaciones, entregas, gastos, deudas, liquidaciones, ganancia, usuarios y respaldo |
| Encargado | Registra entregas, gastos, adelantos y pagos, y liquida; no ve ganancia, usuarios ni respaldo |
| Chofer | Ve su cuenta: saldo, sus entregas, descuentos y liquidaciones (solo lectura), ayuda y reclamos |

Cuentas de demostración (solo en desarrollo) con «Acceso rápido de prueba» en el login y una flota vacía para ver
los estados vacíos. Credenciales en `docs/CREDENCIALES.md`.

## Pantallas

| Ruta | Pantalla | Historia |
|---|---|---|
| `login`, `registro`, `bienvenida` | Acceso con acceso rápido y redes, crear flota, bienvenida de 3 pasos | — |
| `index` | Inicio: resumen del día (pactado, entregado, faltante), pendientes, deuda de choferes, accesos, favoritos, actividad. Chofer: mi cuenta | — |
| `vehiculos-y-choferes` | Fichas de vehículo y chofer con pestañas, buscador, filtros y orden | HU-01 |
| `nuevo` | Alta y edición de vehículo (tipo, placa, modelo, año, cuota diaria, vencimientos) | HU-01, F1-T4 |
| `detalle/[id]` | Ficha del vehículo: chofer actual, historial de asignaciones, entregas, gastos y ganancia del mes | HU-01, HU-06 |
| `chofer` | Alta y edición de chofer | HU-01 |
| `chofer/[id]` | Cuenta del chofer: saldo, movimientos, adelanto, pago, liquidar, WhatsApp | HU-04 |
| `asignar` | Asignar chofer a vehículo por turno (día, noche o completo) con cuota pactada | HU-01, RP-01 |
| `entrega-diaria` | Carga del día por fecha: pendiente, entregado, faltante, sobrante o día libre | HU-02, RP-02 |
| `entrega` | Registrar o corregir una entrega con la diferencia en vivo | HU-02 |
| `gastos` | Gastos del vehículo con filtros por vehículo, categoría y quién asume | HU-03 |
| `gasto` | Registrar o editar gasto (categoría con imagen, comprobante, a cargo del dueño o del chofer) | HU-03, RP-03 |
| `deudas-y-adelantos` | Saldos de todos los choferes y registro de adelanto, deuda o pago | HU-04, RP-04 |
| `comprobante-liquidacion` | Liquidación diaria, semanal, por turno o personalizada: vista previa, cierre, PDF y WhatsApp | HU-05, RP-05 |
| `liquidaciones` | Historial de liquidaciones con anular (dueño) y volver a compartir | HU-05 |
| `ganancia-vehiculo` | Ranking mensual de vehículos: entregas + otros ingresos − gastos del dueño, PDF y CSV | HU-06, RP-06 |
| `estadisticas` | Gráficos: entregas por día, cumplimiento, gastos por categoría | CrucePass |
| `historial` | Todo lo registrado con chips, buscador y agrupado por fecha | CrucePass |
| `avisos` | Entregas pendientes, deudas altas, vehículos sin chofer, vencimientos, períodos sin liquidar | CrucePass |
| `ajustes` | Cuenta: perfil con avatar, accesos y cerrar sesión | CrucePass |
| `preferencias` | Tema claro/oscuro/sistema, tamaño de letra, aviso diario | CrucePass |
| `usuarios` | Encargados y choferes con acceso (el chofer se enlaza a su ficha) | Roles |
| `respaldo` | Respaldo y restauración en archivo, exportar CSV, borrar datos | F4-T2, ESTADO |
| `ayuda`, `reclamos`, `acerca` | Preguntas frecuentes, reclamos con estado, versión y términos | CrucePass |

## Reglas de negocio (en `src/lib/`, con pruebas)

- RP-01: un vehículo no tiene dos choferes a la vez en el mismo turno (el turno completo choca con todos).
- RP-02: un día libre no genera faltante ni deuda.
- RP-03: un gasto ya descontado en una liquidación no se vuelve a descontar; se avisa de posibles duplicados.
- RP-04: un pago no supera la deuda del chofer.
- RP-05: un período ya liquidado no se vuelve a sumar (los movimientos quedan marcados con la liquidación).
- RP-06: un vehículo sin movimientos aparece con ganancia cero.
- RB-05: saldos y totales se calculan desde los movimientos.

## Imágenes

Prompts en `docs/IMAGENES-CODEX.md`; catálogo central en `src/ui/imagenes.ts`.
