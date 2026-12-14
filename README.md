# BikeUBB — Maqueta Web Interactiva

Maqueta web 100% frontend e interactiva de **BikeUBB**, un **prototipo conceptual nacido de una propuesta de tesis descartada** que igualmente fue llevado a maqueta funcional (en Android con Kotlin/Jetpack Compose/Room y en esta versión web) para explorar cómo se vería y operaría una app de bicicleteros en la **Universidad del Bío-Bío (Campus Concepción)**. Todos los datos, cupos y alertas son simulados localmente en el navegador (`localStorage`), sin backend ni despliegue oficial.

## Flujos simulados en la maqueta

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

## Código fuente del prototipo Android

Repositorio del prototipo Android (Kotlin): [SrTimin/UBB_BICICLETAS](https://github.com/SrTimin/UBB_BICICLETAS)
