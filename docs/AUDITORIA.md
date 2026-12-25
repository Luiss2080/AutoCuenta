# Auditoría de AutoCuenta (24/12/2026)

Revisión de punta a punta al llevar la plantilla base (lista, alta y detalle de vehículos) a la app completa con la
fórmula visual de CrucePass: código, vista web (celular 412×915 y tablet 820×1180, claro y oscuro, los tres roles) y
cumplimiento de cada documento de `docs/`. La app es sin conexión y sin servidor: los permisos por rol se aplican en
la navegación (`Stack.Protected` en `app/_layout.tsx`) y en `src/lib/roles.ts`, y los montos se recalculan en la base
(`src/db/*`) dentro de transacciones.

## 1. Hallazgos

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Datos | La base solo tenía `movimientos` genéricos: no había entregas con lo pactado, ni días libres, ni saldos del chofer, ni marca de qué ya se liquidó. | Alta | Esquema v2 con migraciones por `PRAGMA user_version`, idempotentes y en cola por archivo (`src/db/schema.ts`, `src/db/index.ts`): `entregas`, `saldos`, turno y modalidad en `asignaciones`, `liquidacion_id` en cada movimiento. `migraciones.test.ts` corre dos veces y desde la base vieja sin perder datos. |
| 2 | Navegación | Riesgo heredado de CuentaClara: si `SQLiteProvider` recibe un `onInit` nuevo en cada render, al cambiar el tema o el perfil la base se reabre y la app vuelve sola al Inicio. | Alta | `onInit` con `useCallback` por flota en `app/_layout.tsx`. Verificado en la vista web cambiando tema y tamaño de letra en Preferencias: la ruta se queda. |
| 3 | Reglas | Nada impedía dos choferes en el mismo vehículo y turno (RP-01). | Alta | `src/lib/flota.ts` (`choquesDeVehiculo`, el turno completo choca con todos) y `asignar` lo vuelve a validar en la transacción. Al chocar, la pantalla ofrece terminar la asignación anterior. `flota.test.ts`. |
| 4 | Reglas | Un período liquidado se podía volver a sumar y sus entregas seguían editables (RP-05). | Alta | `cerrarLiquidacion` marca entregas, gastos y saldos con la liquidación; los periodos que se cruzan en el mismo turno se rechazan; las pantallas bloquean la edición de lo liquidado. Anular (solo dueño) libera los movimientos. `liquidacion.test.ts`, `flota.test.ts`. |
| 5 | Reglas | El mismo gasto se podía cargar dos veces (RP-03). | Media | Comprobante único por flota y confirmación si coinciden fecha, categoría, vehículo y monto (`revisarGasto`). Un gasto liquidado no vuelve a descontarse. |
| 6 | Reglas | Un pago podía dejar al chofer con saldo a favor ficticio (RP-04). | Media | `validarPago` en `src/lib/cuenta.ts` contra el saldo recalculado (RB-05) y otra vez en `registrarSaldo`. |
| 7 | Roles | La plantilla no tenía cuentas: cualquiera veía la ganancia. | Alta | Login local con sal y 1.000 rondas de SHA-256, límite de 5 intentos (30 s), roles dueño / encargado / chofer. El chofer queda enlazado a su ficha (`usuarios.conductor_id`) y solo ve su cuenta, su historial y sus liquidaciones (`liquidacion/[id]` lo comprueba). |
| 8 | Pantallas | Pantallas copiadas de CuentaClara con textos de fiados y tienda (respaldo, usuarios, avisos, historial, estadísticas, ajustes). | Media | Reescritas para la flota; búsqueda en `app/` y `src/` sin restos de «fiado», «tienda», «cliente» ni «libreta». |
| 9 | Datos | La liquidación guardaba solo el total: no se podía volver a sacar el PDF igual. | Media | Columnas de entregado, pactado, gastos, adelantos y arrastre en `liquidaciones`; `calculoGuardado` rehace el comprobante. |
| 10 | Pantallas | Faltaban tema oscuro real y tamaño de letra. | Media | Variables CSS en `global.css`, paleta ámbar/grafito (`src/ui/paleta.ts`), `usePaleta()` para íconos y SVG, escala ×1 / ×1,15 / ×1,3 en Preferencias. Contraste AA probado en `paleta.test.ts`. |
| 11 | Configuración | `app.json` sin ícono, splash, favicon ni tablet en iOS. | Media | Ícono, ícono adaptable (`#A16207`), splash, favicon, `supportsTablet: true`, color de avisos y descripción. |
| 12 | Privacidad | No se podían borrar los datos personales (SPEC §8). | Media | Respaldo → «Vaciar la flota» (`vaciarFlota`, `extras.test.ts`) con confirmación. |
| 13 | Rendimiento | Listas de 1.000 entregas. | — | Historial por páginas de 40 con «Ver más»; resumen y ranking en SQL. `volumen.test.ts` con 1.000 entregas. |
| 14 | Consistencia | Archivos largos. | Baja | Ningún `.ts`/`.tsx` de `app/` y `src/` pasa de 300 líneas; piezas en `src/components/{inicio,flota,chofer,entrega,liquidacion}`. |
| 16 | Textos | En Avisos salía «Venció el revisión técnica». | Baja | Artículo según el vencimiento (`src/lib/avisos.ts`, prueba en `avisos.test.ts`). |
| 17 | Pantallas | En Nuevo gasto «Mantenimiento» se cortaba en dos líneas y la grilla dejaba un hueco a la derecha. | Baja | Las categorías ocupan un tercio del ancho cada una. |
| 18 | Pantallas | En la cuenta del chofer el botón «Adelanto o pago» se cortaba en el celular. | Baja | Texto «Pagos» (abre adelanto, deuda o pago). |
| 19 | Datos | El historial mostraba las fechas de la liquidación en ISO (RB-03). | Baja | `FilaEvento` las muestra en formato local. |
| 20 | Pantallas | Abrir `entrega` sin asignación dejaba un texto suelto sin salida. | Baja | Aviso ilustrado con «Ir a la entrega del día». |
| 15 | Textos | En tú, sin emojis, íconos vectoriales; «Síguenos en redes» con los íconos reales y aviso «Muy pronto» porque todavía no hay páginas. | — | Revisado con búsqueda en el código. |

Comparación con CrucePass (`C:\laragon\www\CrucePass\docs\capturas\app\`): misma hoja blanca montada sobre la
cabecera con foto y degradado, radios 24/18/999, títulos con barra de color, campos en pastilla con ícono, botones
con degradado, diálogos propios, barra inferior flotante con botón central, chips, hojas inferiores, deslizar con
acciones, toasts con «Deshacer» y estados vacíos ilustrados. Variaciones propias: paleta ámbar taxi, botón central
«Entrega», tarjeta de saldo del chofer con libro de cuenta y ranking de vehículos.

## 2. Cumplimiento de documentos

Estados: **hecho**, **imposible aquí** (necesita un teléfono físico, un servicio externo o una decisión del
usuario). Nota sobre nombres: los documentos hablan de `choferes` y `gastos`; se reutilizaron las tablas existentes
`conductores` y `movimientos` (tipo `gasto`) para no romper la base programada; el resto de columnas coincide.

### ROADMAP.md, PLANNING.md, PLAN.md y BACKLOG.md (tareas)

| Ítem | Estado | Dónde |
|---|---|---|
| F1-T1 Instalar dependencias y abrir | Hecho (vista web; Expo Go en teléfono: imposible aquí) | `package.json`, `npx expo start --web` |
| F1-T2 Alta, lista y detalle en modo avión | Hecho en la vista web sin red; teléfono: imposible aquí | todo local, sin `fetch` |
| F1-T3 La base se crea y migra sola | Hecho | `src/db/index.ts`, `migraciones.test.ts` |
| F1-T4 Editar con el mismo formulario y validación | Hecho | `app/nuevo.tsx`, `app/chofer.tsx`, `app/entrega.tsx`, `app/gasto.tsx`, `src/lib/validacion.ts` |
| F1-T5 Borrar con confirmación y relacionados | Hecho | `borrarVehiculo`, `borrarChofer` (bloquea si hay liquidaciones), diálogos propios |
| F1-T6 Pruebas de edición y borrado | Hecho | `src/db/__tests__/flota.test.ts` |
| F1-T7 ESTADO.md y CHANGELOG | Hecho | `docs/ESTADO.md`, `CHANGELOG.md` |
| F2-T1 Datos de choferes y asignaciones | Hecho | `conductores`, `asignaciones` (turno, modalidad, cuota, porcentaje) |
| F2-T2 RP-01 con pruebas | Hecho | `src/lib/flota.ts`, `flota.test.ts` |
| F2-T3 Fichas de vehículo y chofer | Hecho | `app/vehiculos-y-choferes.tsx`, `app/detalle/[id].tsx`, `app/chofer/[id].tsx`, `app/asignar.tsx` |
| F2-T4, F2-T9, F2-T14, F3-T4, F3-T9, F3-T14 Vacíos, carga y errores | Hecho | `Aviso` con ilustración, `Cargando`/esqueleto, mensajes en español |
| F2-T6 Datos de entregas | Hecho | tabla `entregas` (asignación, fecha, pactado, entregado, producido, libre) |
| F2-T7 RP-02 con pruebas | Hecho | `src/lib/entrega.ts`, `cuenta.test.ts` |
| F2-T8 Carga del día | Hecho | `app/entrega-diaria.tsx`, `app/entrega.tsx` |
| F2-T11 Datos de gastos (quién asume) | Hecho | `movimientos.a_cargo_conductor`, `comprobante` |
| F2-T12 RP-03 con pruebas | Hecho | `src/lib/gastos.ts`, `liquidacion.test.ts` |
| F2-T13 Gastos del vehículo | Hecho | `app/gastos.tsx`, `app/gasto.tsx` |
| F3-T1 Datos de saldos | Hecho | tabla `saldos` (adelanto, deuda, pago) |
| F3-T2 RP-04 con pruebas | Hecho | `validarPago`, `cuenta.test.ts` |
| F3-T3 Cuenta del chofer | Hecho | `app/chofer/[id].tsx`, `app/deudas-y-adelantos.tsx`, `app/saldo.tsx` |
| F3-T6 Datos de liquidaciones | Hecho | `liquidaciones` con período, turno y desglose |
| F3-T7 RP-05 con pruebas | Hecho | `src/lib/liquidacion.ts`, `liquidacion.test.ts` |
| F3-T8 Vista previa y compartir | Hecho | `app/comprobante-liquidacion.tsx`, `app/liquidacion/[id].tsx` (PDF y WhatsApp) |
| F3-T11 Consulta de entregas y gastos | Hecho | `src/db/reportes.ts` |
| F3-T12 RP-06 con pruebas | Hecho | `src/lib/ganancia.ts`, `liquidacion.test.ts` |
| F3-T13 Ranking de vehículos | Hecho | `app/ganancia-vehiculo.tsx` (PDF y CSV) |
| F2-T5, F2-T10, F2-T15, F3-T5, F3-T10, F3-T15 Verificación manual en un teléfono | Hecho en la vista web; teléfono: imposible aquí | capturas en `docs/capturas/` |
| F4-T1 Datos de ejemplo y guía de una página | Hecho | `src/db/demo.ts`, `docs/GUIA-DE-USO.md`, `docs/CREDENCIALES.md` |
| F4-T2 Respaldo y restauración | Hecho | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| F4-T3 APK | Imposible aquí (decisión del usuario: EAS o compilación local) | `eas.json` |
| F4-T4 a F4-T6 Piloto, seguimiento y correcciones | Imposible aquí (clientes reales) | — |
| F4-T7 Íconos, nombre, textos y capturas | Hecho | `assets/images/marca`, `app.json`, README |
| F4-T8 Release v1.0.0 y precio | Imposible aquí (decisión del usuario) | — |
| PLAN Fase 0: entrevistas y validación | Imposible aquí (usuario) | — |
| PLANNING «Definición de terminado» (tsc, test, sin conexión, vacíos, persistencia, prueba de la regla, CHANGELOG) | Hecho | ver §4 |

### SPEC.md y PROPUESTA.md (reglas, historias y requisitos)

| Ítem | Estado | Dónde |
|---|---|---|
| RB-01 Obligatorios | Hecho | `src/lib/validacion.ts`, `Campo` con error |
| RB-02 Montos ≥ 0 en bolivianos | Hecho | `leerMonto`, `formatearMonto` («Bs») |
| RB-03 Fechas ISO, vista local | Hecho | `src/lib/fechas.ts`, `fechaCorta` |
| RB-04 Confirmar borrar o anular | Hecho | `useDialogos().confirmar` en cada borrado y anulación |
| RB-05 Totales desde movimientos | Hecho | `resumenCuenta`, `saldoChofer`, reportes en SQL |
| RP-01 a RP-06 | Hecho | ver hallazgos 3 a 6 y `src/lib/__tests__` |
| HU-01 a HU-06 flujo, caso borde, persistencia y validación | Hecho | pantallas de arriba; persistencia en SQLite |
| Fuera de la 1.0 (facturación, pagos en línea, App Store, varios negocios) | Respetado | — |
| RNF sin conexión, español, 1.000 registros, toques ≥ 44, datos borrables | Hecho | `volumen.test.ts`, `Pulsa` con `hitSlop`, «Vaciar la flota» |
| expo-sqlite, expo-print, expo-sharing | Hecho | `src/db`, `src/lib/archivos.ts` |
| Mensajes estándar §12 | Hecho (en tú: «¿Seguro que quieres borrarlo?») | diálogos |
| Criterios de lanzamiento: tsc y test | Hecho | §4 |
| Criterios de lanzamiento: APK, teléfono limpio, piloto | Imposible aquí | — |

### PANTALLAS.md, PLAN-CRUCEPASS.md, DATOS.md y ESTADO.md

| Ítem | Estado | Dónde |
|---|---|---|
| Las 27 rutas de PLAN-CRUCEPASS | Hecho | `app/` (una por ruta) |
| PANTALLAS: mapa, elementos comunes y las seis pantallas de la propuesta | Hecho | `EncabezadoApp`, `Pantalla`, `BarraInferior`, rutas HU-01 a HU-06 |
| Roles dueño / encargado / chofer | Hecho | `src/lib/roles.ts`, `Stack.Protected`, `usuarios.tsx` |
| Tablet ≥ 768 px | Hecho | `src/ui/diseno.ts`, rejillas en flota e inicio |
| DATOS: tablas, índices, integridad y respaldo | Hecho | `src/db/schema.ts` (índices por fecha y asignación, `UNIQUE (asignacion_id, fecha)`) |
| ESTADO: editar y borrar | Hecho | F1-T4, F1-T5 |
| ESTADO: liquidación diaria y semanal con cierre | Hecho | `comprobante-liquidacion.tsx` (día, semana, quincena, mes, personalizada y por turno) |
| ESTADO: arrastre de saldo a favor | Hecho | `arrastre` en `src/lib/cuenta.ts` |
| ESTADO: rentabilidad por vehículo | Hecho | `ganancia-vehiculo.tsx`, `detalle/[id].tsx` |
| ESTADO: exportar CSV | Hecho | ganancia, historial y accesos en Respaldo |

### PRUEBAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| CB-01 a CB-05 | Hecho | `src/db/__tests__` y vista web (flota vacía de `carla`) |
| CP-01a..c a CP-06a..c | Hecho | pruebas de reglas y de consultas; vista web |
| CP-0Xd en modo avión | Imposible aquí (teléfono) | la app no usa red |
| Denegar permisos (avisos, archivos) | Imposible aquí (teléfono) | si se niega, la app sigue y lo explica |
| 1.000 registros | Hecho | `volumen.test.ts` |
| Actualizar sin perder datos | Hecho | `migraciones.test.ts` |
| Casos en un Android real | Imposible aquí (teléfono) | — |

## 3. Pendientes honestos
- Probar en un teléfono Android real: Expo Go, modo avión, permisos, aviso diario, sombras y el tema «Sistema».
- APK, piloto con 1 a 3 dueños de flota, precio y release v1.0.0 (los decide el usuario).
- Las redes del pie del login no tienen páginas todavía: muestran «Muy pronto» hasta que el usuario dé las direcciones.

## 4. Verificación
`npx tsc --noEmit`, `npx expo lint` y `npm test` sin errores. Capturas en `docs/capturas/` (dueño, encargada,
chofer y flota vacía; claro y oscuro; celular 412×915 y tablet 820×1180), tomadas sobre la exportación web de la
app, porque el servidor de desarrollo de Metro no llegó a iniciar el vigilante de archivos en esta máquina.

## Revisión final BRIEF7 (24/12/2026)

Recorrido en Expo web (puerto 8091) en celular 412×915 y tablet 820×1180, claro y oscuro, con las cuatro cuentas
(Marco dueño, Lucía encargada, Juan chofer, Carla flota vacía), comparando con las capturas de CrucePass.

- **Login:** cabecera con imagen, tarjeta superpuesta, campos con ícono, botón con degradado, «Acceso rápido de
  prueba» que solo rellena y «Síguenos en redes» con íconos reales. Nombre y eslogan propios. Sin hallazgos.
- **Inicio y menú:** 23 rutas recorridas sin errores de consola ni desbordes; barra inferior con el botón central
  Entrega (el chofer tiene su propia barra de cuatro pestañas); estados vacíos ilustrados con Carla.
- **Acciones reales probadas:** crear vehículo (aparece en «Tu flota» y en el ranking), crear reclamo (aparece en la
  lista) y exportar la ganancia del mes en CSV (se descarga `ganancia-2026-12.csv`).
- **Corregido:**
  - «Ganancia por vehículo» titulaba «Diciembre De 2026» (la clase `capitalize` subía el «de»): ahora «Diciembre de 2026».
  - Reclamos: el día de creación y de cambio salía de la marca en UTC; de noche mostraba el día siguiente
    («vie 25 dic» el jueves 24). Ahora usa la fecha local y dice «Hoy».
  - Estadísticas: el total del centro de la dona («Bs 15.699,25») se salía del anillo; ahora el texto tiene el ancho
    del hueco y baja de tamaño si es largo.
  - Inicio en tablet: los siete accesos rápidos dejaban «Historial» solo en una segunda fila; ahora caben en una.
- **Verificación:** `tsc --noEmit` sin errores; `npm test` 18 suites y 87 pruebas en verde.
