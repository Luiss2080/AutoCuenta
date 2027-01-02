<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de AutoCuenta" />
  <h1>AutoCuenta</h1>
  <p><b>Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/AutoCuenta/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/AutoCuenta?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**AutoCuenta** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** dueños de taxis, micros y motos de reparto · **Estado:** 1.0 programada y probada en la vista web; falta el piloto en teléfono.

## 🎬 Vista rápida

<p align="center">
  <img src="docs/capturas/dueno-tablet/01-inicio.png" width="85%" alt="Inicio del dueño en tablet: ganancia del mes de la flota en Bs, accesos rápidos a entrega, gasto y adelanto, vehículos favoritos y gráfico de los últimos 7 días" />
</p>

<sub>Capturas reales de la app corriendo en el navegador (`npx expo start --web`), con datos de demostración ficticios. La app es solo móvil: las «capturas de escritorio» son de la vista de tablet (820×1180) y las demás, de celular (412×915).</sub>

| Vehículos y choferes | Entrega diaria |
|---|---|
| <img src="docs/capturas/dueno-tablet/02-vehiculos-y-choferes.png" alt="Lista de la flota con cinco vehículos, alertas de seguro y revisión, buscador y orden por entregado" /> | <img src="docs/capturas/dueno-tablet/05-entrega-diaria.png" alt="Entrega del día con lo pactado, lo entregado, pendientes y estado de cada chofer" /> |
| **Gastos por categoría** | **Ganancia por vehículo** |
| <img src="docs/capturas/dueno-tablet/06-gastos.png" alt="Gastos con filtros por periodo, responsable y categoría, agrupados por día con montos en Bs" /> | <img src="docs/capturas/dueno-tablet/07-ganancia-vehiculo.png" alt="Ranking mensual de ganancia por vehículo con margen y botones para PDF y CSV" /> |
| **Liquidación con vista previa** | **Estadísticas** |
| <img src="docs/capturas/dueno-tablet/09-comprobante-liquidacion_chofer_1.png" alt="Liquidación de un chofer con periodo, turno, vista previa de pactado, entregado y saldo final" /> | <img src="docs/capturas/dueno-tablet/08-estadisticas.png" alt="Estadísticas de seis meses con entregas y gastos por mes, gastos por categoría y choferes que más deben" /> |

**Versión celular (412×915)**

| Deudas y adelantos | Vista del chofer | Tema oscuro |
|---|---|---|
| <img src="docs/capturas/dueno-cel/08-deudas-y-adelantos.png" width="260" alt="Deudas y adelantos en celular: cuánto deben los choferes, filtros y lista de saldos en Bs" /> | <img src="docs/capturas/chofer-cel/01-inicio.png" width="260" alt="Inicio del chofer con su deuda total y cómo se forma el saldo" /> | <img src="docs/capturas/dueno-cel-oscuro/12-estadisticas.png" width="260" alt="Estadísticas en celular con tema oscuro" /> |

Más capturas por rol (dueño, encargado y chofer; celular, tablet, claro y oscuro) en [docs/capturas](docs/capturas).

```text
Vehículo y chofer → turno y cuota → entrega diaria → gastos y deudas
   → liquidación en PDF o WhatsApp → ganancia por vehículo
```

## ✨ Características

- **Vehículos y choferes**: fichas, asignación por turno (día, noche o completo) con cuota fija o porcentaje; un vehículo no tiene dos choferes en el mismo turno.
- **Entrega diaria**: lo pactado contra lo entregado, faltantes, sobrantes y días libres que no generan deuda.
- **Gastos** por categoría con comprobante, a cargo del dueño o del chofer, sin descontarlos dos veces.
- **Deudas y adelantos**: saldo del chofer calculado desde sus movimientos; un pago no supera la deuda.
- **Liquidación** diaria, semanal, por turno o personalizada, con vista previa, PDF y WhatsApp; lo liquidado no se vuelve a sumar.
- **Ganancia por vehículo**: ranking mensual con PDF y CSV.
- Roles dueño, encargado y chofer con login local; avisos, historial, estadísticas, favoritos, ayuda y reclamos.
- Respaldo y restauración en archivo, tema claro u oscuro, tamaño de letra, celular y tablet. Todo sin conexión.

Guía en [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md).

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo SDK 58 (TypeScript) |
| Navegación | Expo Router con rutas protegidas por rol |
| Estilos | NativeWind (Tailwind) con tema claro y oscuro |
| Datos | SQLite local (expo-sqlite) con migraciones |
| Documentos | expo-print y expo-sharing |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
AutoCuenta/
├── app/        # Pantallas y rutas (Expo Router)
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes, capturas y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/AutoCuenta.git
   cd AutoCuenta
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npx expo start --web
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

Última ejecución: **87 pruebas en 18 suites, todas pasan** (Jest); `tsc --noEmit` y `eslint` sin errores. El CI (GitHub Actions) repite estos pasos.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y piloto con clientes: hasta ahora se verificó en el navegador.
- Sincronización entre teléfonos: no hay servidor.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · AutoCuenta</sub>
</div>
