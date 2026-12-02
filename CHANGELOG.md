# Cambios

## 3.0.0 (diciembre 2026)

Versión final: **Context-Aware Ionic App** (unidad III).

- **Geolocalización** (Capacitor Geolocation): pestaña Gym con latitud, longitud y precisión; "mi gimnasio" con distancia (Haversine); permisos pedidos solo al tocar el botón; ubicación aproximada aceptada; errores con mensaje para cada caso; el seguimiento se pausa en segundo plano.
- **Sensores**: acelerómetro (Capacitor Motion) con valores X, Y, Z, gráfica y contador de repeticiones con vibración (Haptics); batería (Capacitor Device).
- **Contexto**: 3 variables (ubicación, conexión, batería) y 3 reglas en `rules.ts`: R1 registrar asistencia, R2 modo gimnasio, R3 ahorro de batería.
- **API**: `GET` y `POST /api/checkins`, tabla `checkins`.
- **Pruebas**: `npm run test:unit` (18) y `npm run test:api` (9) con `node --test`.
- **Auditoría**: `docs/auditoria.md` con pruebas, errores encontrados y correcciones.
- Android: permisos de ubicación y vibración; `versionCode 3`, `versionName 3.0.0`.

## 2.0.0 (diciembre 2026)

Versión para el examen de la unidad II: **Connected Ionic App**.

- Integra las subsecciones 1 a 4: API REST propia (Express + SQLite), CRUD remoto, sincronización local-remota con cola de pendientes, manejo de errores de red y fotos de progreso.
- README reescrito con la tabla de requisitos, instrucciones de Android (`npx cap run android`) y estructura actual.
- `docs/api.md`: sección para probar cada endpoint con `curl`.
- `docs/guia-defensa.md`: recorrido de una petición y tres ejercicios para agregar o modificar endpoints.
- Bitácoras de IA y de problemas actualizadas.
- Android: plugins de cámara y archivos registrados (`cap sync`), `versionCode 2` y `versionName 2.0.0`.

## Unidad II · 4: multimedia

- Pestaña Progreso con fotos tomadas con la cámara o elegidas de la galería (Capacitor Camera 9).
- Las fotos se guardan con Capacitor Filesystem; la lista y las notas en Preferences.
- Galería responsiva, visor con edición de nota y eliminación, animación al agregar.
- Comparador interactivo antes/después (`BeforeAfterComponent`).

## Unidad II · 3: sincronización local-remota

- `OutboxService`: cola de cambios pendientes guardada en el teléfono, con unión de cambios de la misma rutina.
- `SyncService`: envía la cola (POST, PUT, PATCH, DELETE), cambia ids temporales por los del servidor y descarga los datos (GET).
- Los cambios se aplican primero en el teléfono, con o sin conexión.
- `SyncStatusComponent` en Inicio y Mis rutinas; etiqueta "Pendiente" en rutinas y entrenamientos.
- Reintento al reconectar, al deslizar, al tocar el indicador y cada 30 s.

## Unidad II · 2: consumo de la API REST

- API REST en `server/` (Express + SQLite) con todos los endpoints de `docs/api.md`.
- La app usa la API: GET al abrir y al deslizar, POST al crear, PUT al editar, PATCH al renombrar y DELETE al eliminar.
- Entrenamientos y catálogo de ejercicios también vienen de la API.
- `UiFeedbackService`: "Cargando…" en cada petición y mensajes de resultado o error.
- Estado del servidor en Mis rutinas y caché local cuando la API no responde.
- Android configurado con `androidScheme: 'http'` y `cleartext` para conectarse a la API local.

## Unidad II · 1: diseño cliente-servidor

- Documentación de la API en `docs/api.md` (endpoints, métodos, JSON, errores y base de datos).
- `GymApiService` y `ApiError` para consumir la API; `provideHttpClient` y `environment.apiUrl`.
- Campo opcional `updatedAt` en `Routine` y `WorkoutSession`.
- Video de bienvenida en Inicio (`public/media/meme.mp4`).

## 1.0.0 (diciembre 2026)

Primera versión completa para el examen de la unidad 1.

- Plataforma Android agregada con Capacitor (`android/`).
- Script `npm run build:android` para compilar y sincronizar con Android.

## Sección 4: operación sin conexión

- Detección de conexión con Capacitor Network y aviso "Sin conexión".
- Catálogo de ejercicios descargado de GitHub con caché y límite de 6 segundos.
- Recuperación ante fallos al guardar y `GlobalErrorHandler`.

## Sección 3: persistencia local

- Rutinas y entrenamientos guardados con Capacitor Preferences.
- Vista "Entrenamiento en curso" con cronómetro y registro de entrenamientos.

## Sección 2: servicios y CRUD

- `RoutineService` con crear, consultar, editar y eliminar rutinas.
- Formulario de rutinas con validaciones.
- `ExerciseService` y `WorkoutService`.

## Sección 1: proyecto base

- Proyecto Ionic + Angular con tres vistas y navegación con tabs.
- Modelo de datos inicial y datos de ejemplo.
