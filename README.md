<div align="center">

<img src="docs/assets/logo.svg" alt="AutoCuenta" width="96" height="96"/>

# AutoCuenta

**Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[Propuesta](#propuesta) · [Características](#características) · [Stack](#stack) · [Estructura](#estructura) · [Configuración](#configuración) · [Pruebas](#pruebas) · [Contribuir](#contribuir) · [Licencia](#licencia)

</div>

---

## Propuesta

Liquidación diaria del chofer, deudas pendientes y ganancia real por vehículo.

**Para:** Dueños de taxis, micros y motos de reparto · **Estado:** 1.0 programada y probada en la vista web; falta el piloto en teléfono.

## Características

- **Vehículos y choferes**: fichas, asignación por turno (día, noche o completo) con cuota fija o porcentaje; un vehículo no tiene dos choferes en el mismo turno.
- **Entrega diaria**: lo pactado contra lo entregado, faltantes, sobrantes y días libres que no generan deuda.
- **Gastos** por categoría con comprobante, a cargo del dueño o del chofer, sin descontarlos dos veces.
- **Deudas y adelantos**: saldo del chofer calculado desde sus movimientos; un pago no supera la deuda.
- **Liquidación** diaria, semanal, por turno o personalizada, con vista previa, PDF y WhatsApp; lo liquidado no se vuelve a sumar.
- **Ganancia por vehículo**: ranking mensual con PDF y CSV.
- Roles dueño, encargado y chofer con login local; avisos, historial, estadísticas, favoritos, ayuda y reclamos.
- Respaldo y restauración en archivo, tema claro u oscuro, tamaño de letra, celular y tablet. Todo sin conexión.

Cuentas de prueba en [docs/CREDENCIALES.md](docs/CREDENCIALES.md) y guía en [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md).

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo SDK 58 (TypeScript) |
| Navegación | Expo Router con rutas protegidas por rol |
| Estilos | NativeWind (Tailwind) con tema claro y oscuro |
| Datos | SQLite local (expo-sqlite) con migraciones |
| Documentos | expo-print y expo-sharing |
| Pruebas | Jest |

## Roadmap

1. Completar la base
2. Núcleo de la propuesta
3. Diferenciador
4. Piloto y lanzamiento

[Propuesta](docs/PROPUESTA.md) · [Especificación](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## Estructura

```
AutoCuenta/
├── app/            # Pantallas y rutas
├── src/db/         # Base SQLite, migraciones y consultas
├── src/lib/        # Reglas de negocio con pruebas
├── src/components/ # Componentes reutilizables
├── src/ui/         # Tema, paleta e imágenes
├── assets/images/  # Imágenes de la app
└── docs/           # Propuesta, planes, auditoría y capturas
```

## Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/AutoCuenta.git
cd AutoCuenta
npm install
npx expo start
```

## Pruebas

```bash
npm test
npx tsc --noEmit
npx expo lint
```

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
