# BikeUBB — Réplica Web Interactiva

Réplica web 100% frontend e interactiva de **BikeUBB**, una **aplicación Android nativa creada desde cero** en **Kotlin, Jetpack Compose, Material 3, MVVM, Room SQLite y ZXing QR**. Nació como una propuesta de tesis que finalmente fue descartada; si bien se mantiene como **maqueta funcional** y no llegó a desplegarse oficialmente en la **Universidad del Bío-Bío (Campus Concepción)**, esta versión web permite recorrer sus pantallas y flujos desde el navegador sin instalar el APK, usando datos simulados localmente en `localStorage`.

## Flujos simulados en la réplica web

- **Acceso por roles simulados**: vista **Estudiante** y vista **Guardia de Campus** (además de pantalla de inicio de sesión UBB y registro de prueba).
- **Estacionamiento mediante QR**: escáner simulado, ingreso manual de puesto, generación de código QR, selección de vehículo y cronómetro activo.
- **Esquema interactivo del campus**: 5 sectores del Campus Concepción (`GANTES`, `ING`, `BIBLIO`, `GIM`, `FACE`) con disponibilidad simulada, filtros y selección por puesto (#1–#80).
- **Aviso y alerta al guardia más cercano**: simulación de proximidad en metros entre el bicicletero y 3 guardias de prueba (**Carlos Mendoza**, **Patricia Morales** y **Roberto Díaz**), con alerta sonora (Web Audio API), vibración y flujo de confirmación (*Alarma enviada → En camino → Atendida*).
- **Gestión de vehículos, historial con estimación de CO₂ y bitácora de incidencias**: con persistencia local en `localStorage` y botón para restablecer los datos simulados en cualquier momento.

## Desarrollo local

```bash
npm install
npm run dev
```

## Código fuente Android nativo

Repositorio con el proyecto Android nativo completo (compilable a APK): [SrTimin/UBB_BICICLETAS](https://github.com/SrTimin/UBB_BICICLETAS)
