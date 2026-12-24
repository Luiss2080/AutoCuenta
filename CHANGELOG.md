# Changelog

Todos los cambios notables de este proyecto se documentan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado
- Login local con sal y hash, límite de intentos, roles dueño, encargado y chofer, crear flota y bienvenida de 3 pasos; acceso rápido de prueba solo en desarrollo.
- Vehículos y choferes con fichas, asignación por turno con cuota fija o porcentaje e historial (RP-01).
- Entrega del día con diferencia en vivo, deslizar para completa o libre, y días libres sin deuda (RP-02).
- Gastos por categoría con comprobante, a cargo del dueño o del chofer, sin duplicados (RP-03).
- Adelantos, deudas y pagos que no superan la deuda (RP-04); cuenta del chofer con libro y WhatsApp.
- Liquidación diaria, semanal, por turno o personalizada con vista previa, PDF, WhatsApp y anulación; lo liquidado queda bloqueado (RP-05).
- Ganancia por vehículo con ranking mensual, PDF y CSV (RP-06); estadísticas, historial con CSV, avisos y favoritos.
- Usuarios (encargado y choferes enlazados a su ficha), respaldo y restauración, vaciar la flota, ayuda, reclamos y acerca de.
- Fórmula visual de CrucePass en ámbar, tema claro u oscuro, tamaño de letra, celular y tablet, imágenes propias.
- Migraciones versionadas e idempotentes desde la base anterior; pruebas de reglas, consultas y 1.000 registros.
- Estructura inicial del repositorio: licencia MIT, guía de contribución, código de conducta, política de seguridad, soporte, plantillas de issues y pull requests, CI y logo.
- README con el alcance, el modelo de datos y la hoja de ruta de la app.
