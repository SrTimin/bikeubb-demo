# BikeUBB — Demo Web Interactiva

Demostración web 100% frontend e interactiva de **BikeUBB**, la aplicación móvil Android nativa (Kotlin, Jetpack Compose, Material 3, Room SQLite y ZXing QR) para la gestión y seguridad de bicicleteros en la **Universidad del Bío-Bío (Campus Concepción)**.

## Funcionalidades incluidas en la demo

- **Acceso completo por roles**: vista **Estudiante** y vista **Guardia de Campus** (además de pantalla de inicio de sesión institucional UBB y registro de estudiantes).
- **Estacionamiento mediante QR**: escáner simulado, ingreso manual de puesto, generación de código QR en vivo, selección de vehículo y cronómetro activo en tiempo real.
- **Mapa interactivo del campus**: 5 bicicleteros reales de Campus Concepción (`GANTES`, `ING`, `BIBLIO`, `GIM`, `FACE`) con disponibilidad en vivo, filtros y selección por puesto (#1–#80).
- **Llamado y alarma al guardia más cercano**: cálculo automático de proximidad en metros entre el bicicletero y los 3 guardias en turno (**Carlos Mendoza**, **Patricia Morales** y **Roberto Díaz**), con alarma sonora (Web Audio API), vibración y flujo de confirmación (*Alarma enviada → En camino → Atendida*).
- **Gestión de vehículos, historial con estimación de CO₂ y bitácora de incidencias**: con persistencia local en `localStorage` y botón para restablecer los datos de prueba en cualquier momento.

## Desarrollo local

```bash
npm install
npm run dev
```

## Código fuente Android

Repositorio original de la app Android nativa: [SrTimin/UBB_BICICLETAS](https://github.com/SrTimin/UBB_BICICLETAS)
