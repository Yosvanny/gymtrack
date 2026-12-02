# GymTrack

**Versión 3.0.0** · Context-Aware Ionic App

Aplicación móvil para gestionar rutinas de gimnasio, registrar entrenamientos y fotos de progreso. Es cliente de una API REST propia, funciona sin conexión y cambia su comportamiento según el contexto: dónde estás (GPS), si hay internet y cuánta batería queda.

## Objetivo

Desarrollar una aplicación móvil que permita a los usuarios consultar rutinas de entrenamiento, visualizar ejercicios con sus series, repeticiones y peso recomendado, y registrar sus actividades físicas, facilitando el seguimiento de sus entrenamientos.

## Tecnologías

| Parte | Tecnología |
| --- | --- |
| App móvil | Ionic 9, Angular 22 (signals, componentes standalone), TypeScript |
| Nativo | Capacitor 9 (Android): Preferences, Network, Camera, Filesystem, Geolocation, Motion, Device, Haptics |
| API REST | Node.js 24, Express 5 |
| Base de datos remota | SQLite (`node:sqlite`) |
| Pruebas | `node --test` (unitarias y de API), Playwright (integración en navegador) |
| Control de versiones | Git y GitHub |

## Requisitos de la versión 3.0

| Requisito | Dónde está |
| --- | --- |
| Ionic + Angular + TypeScript | `src/app/` |
| Navegación | 4 pestañas (Inicio, Rutinas, Gym, Progreso) y 7 vistas, `app.routes.ts` |
| Persistencia local | Capacitor Preferences y Filesystem |
| CRUD | Rutinas: crear, consultar, editar, renombrar y eliminar |
| Arquitectura cliente-servidor y API REST | `server/` · [docs/api.md](docs/api.md) |
| Base de datos remota | SQLite en `server/gymtrack.db` |
| Trabajo offline y recuperación de conexión | `core/sync/`: cola de pendientes que se envía al reconectar |
| Multimedia | Fotos de progreso con cámara y comparador antes/después; video de bienvenida |
| Geolocalización | Pestaña Gym → Ubicación: coordenadas, mi gimnasio y distancia |
| Sensor | Pestaña Gym → Sensor: acelerómetro con contador de repeticiones; batería |
| Comportamiento según el contexto | Pestaña Gym → Contexto: reglas R1, R2 y R3 (`core/context/rules.ts`) |
| Manejo de permisos | Ubicación (al tocar el botón), movimiento (iOS y navegador), cámara (selector del sistema) |
| Manejo de errores | Errores de red, de API, de ubicación, de sensor y de almacenamiento con mensaje para el usuario |
| Evidencias de pruebas | [docs/auditoria.md](docs/auditoria.md) y [docs/evidencias/](docs/evidencias/) |
| Bitácora de IA | [docs/ia-log.md](docs/ia-log.md) |

## Arquitectura

![Arquitectura de GymTrack 3.0](docs/diagrama-arquitectura-v3.png)

- **Páginas** muestran datos y nunca llaman a HttpClient directamente.
- **Servicios de datos** leen y escriben primero en el teléfono (Preferences) y agregan cada cambio a la cola de pendientes.
- **SyncService** envía la cola a la API cuando hay conexión y descarga los datos del servidor.
- **GymApiService** tiene un método por endpoint, con límite de 8 s y errores convertidos a `ApiError`.
- **Sensores y hardware**: GPS, acelerómetro, batería, vibración y cámara, cada uno en su servicio.
- **ContextService** junta ubicación, conexión y batería y aplica las reglas de `rules.ts`.
- **Servidor**: Express valida los datos, responde con un formato de error uniforme y guarda en SQLite.

## Cómo ejecutarlo

Requisitos: Node.js 24 o superior.

```bash
npm install
npm --prefix server install   # solo la primera vez
npm run api                   # terminal 1: API en http://localhost:3000/api
npm start                     # terminal 2: app en http://localhost:4200
```

### Android

Requisitos: Android Studio con el SDK y un emulador creado en *Device Manager*.

```bash
npm run api                 # la API debe estar encendida
npm run build:android       # compila y sincroniza (registra los plugins nativos)
npx cap run android         # elige el emulador o teléfono
```

- **Emulador:** la app usa `http://10.0.2.2:3000/api` (apunta a la PC). Para probar el contexto, en *Extended controls*: **Location** (cambiar la ubicación), **Battery** (nivel y cargador) y **Virtual sensors** (mover el teléfono).
- **Teléfono físico:** misma Wi-Fi que la PC y la IP de la PC en `nativeApiUrl` de `src/environments/environment.ts`.
- **APK:** `npx cap open android` → **Build → Generate App Bundles or APKs → Generate APKs** → `android/app/build/outputs/apk/debug/app-debug.apk`.

### Pruebas

```bash
npm run test:unit   # 18 pruebas: distancia, errores de ubicación, reglas y contador de repeticiones
npm run test:api    # 9 pruebas de la API con una base de datos en memoria
```

## Geolocalización

- `LocationService` usa Capacitor Geolocation. El permiso se pide solo al tocar "Obtener mi ubicación"; si ya estaba concedido, la app sigue la ubicación al abrir sin preguntar.
- Se muestran latitud, longitud, precisión y hora; "Ver en mapa" abre Google Maps.
- **Mi gimnasio**: guarda la ubicación actual y calcula la distancia con Haversine (`core/context/geo.ts`). A 150 m o menos se considera que estás en el gimnasio.
- Errores: permiso rechazado, GPS apagado, tiempo agotado u otro, cada uno con su mensaje. El seguimiento se pausa con la app en segundo plano.

## Sensores

- **Acelerómetro** (`MotionService`, Capacitor Motion): X, Y, Z y magnitud en m/s², gráfica de los últimos valores y contador de repeticiones (`RepCounter`, con histéresis) que vibra en cada repetición (Haptics).
- **Batería** (`BatteryService`, Capacitor Device): nivel y si está cargando, cada 60 s.
- Si no hay acelerómetro se avisa a los 3 s; en iOS y en el navegador se pide permiso de movimiento.

## Comportamiento según el contexto

![Diagrama de reglas](docs/diagrama-reglas.png)

| Regla | Si… | Entonces… |
| --- | --- | --- |
| R1 · Registrar asistencia | En el gimnasio Y con conexión | Se habilita "Registrar asistencia" (`POST /api/checkins`) |
| R2 · Modo gimnasio | En el gimnasio | Inicio muestra "Estás en tu gimnasio" |
| R3 · Ahorro de batería | Batería < 20 % Y sin cargar | Se pausa el acelerómetro y no se muestra el video |

Las reglas son funciones puras en `core/context/rules.ts`; `ContextService` las recalcula cuando cambia cualquier variable.

## Sincronización y trabajo offline

1. Cada cambio se aplica al instante en el teléfono y se agrega a la cola de pendientes (`OutboxService`).
2. `SyncService` la envía en orden cuando hay conexión; varios cambios de la misma rutina se juntan.
3. Las rutinas creadas sin conexión tienen un id temporal negativo que se cambia por el del servidor.
4. Después descarga los datos y los combina con lo que siga pendiente.
5. Reintenta al recuperar la conexión, al deslizar la lista, al tocar el indicador y cada 30 s.

![Proceso de sincronización](docs/diagrama-sincronizacion.png)

## Manejo de errores

| Falla | Qué hace la app |
| --- | --- |
| Sin internet | Aviso "Sin conexión"; los cambios quedan pendientes; R1 deshabilitada con el motivo |
| Servidor apagado o lento | "Servidor no disponible", corte a los 8 s y reintento cada 30 s |
| Datos inválidos (400) o recurso inexistente (404) | El cambio se descarta y se registra para no bloquear la cola (la app valida antes de guardar) |
| Permiso de ubicación rechazado | Mensaje con los pasos para activarlo en Ajustes |
| GPS apagado o sin señal | Mensaje específico; si ya había ubicación reciente, se conserva |
| Sin acelerómetro o permiso de movimiento rechazado | Aviso en la tarjeta del sensor |
| Error al guardar en el teléfono | Revierte el cambio en pantalla y muestra un mensaje |
| Cualquier otro error | `GlobalErrorHandler` lo registra y muestra un mensaje |

## Vistas

| Vista | Ruta | Qué muestra |
| --- | --- | --- |
| Inicio | `/tabs/home` | Sincronización, modo gimnasio (R2), ahorro de batería (R3), rutina del día, estadísticas |
| Mis rutinas | `/tabs/routines` | Lista con etiqueta "Pendiente" |
| Detalle de rutina | `/tabs/routines/:id` | Ejercicios; renombrar, editar y eliminar |
| Nueva / editar rutina | `/tabs/routines/new` · `/tabs/routines/:id/edit` | Formulario con validaciones |
| Entrenamiento | `/tabs/routines/:id/workout` | Cronómetro y series por marcar |
| Gym | `/tabs/gym` | Ubicación, sensor y contexto (reglas y asistencia) |
| Progreso | `/tabs/progress` | Fotos, visor y comparador antes/después |

## Estructura

```
src/app/
├── core/
│   ├── api/        GymApiService (un método por endpoint) y ApiError
│   ├── context/    geo.ts (distancia), rules.ts (reglas R1–R3), ContextService
│   ├── sensors/    MotionService (acelerómetro) y RepCounter
│   ├── sync/       OutboxService (cola de pendientes) y SyncService
│   ├── services/   Rutinas, entrenamientos, ejercicios, fotos, ubicación, batería, red, almacenamiento
│   └── models/     Interfaces del modelo de datos
├── pages/          home, routines, routine-detail, routine-form, workout, gym, progress, tabs
└── shared/         Componentes reutilizables
server/
├── src/            API REST (rutas, validación, SQLite)
└── test/           Pruebas de la API
docs/               API, diagramas, auditoría, bitácoras, guía de defensa y evidencias
```

## Persistencia local

| Clave (Preferences) | Contenido |
| --- | --- |
| `gymtrack.routines` · `gymtrack.sessions` | Rutinas y entrenamientos |
| `gymtrack.exercises.cache` | Catálogo de ejercicios |
| `gymtrack.outbox` | Cambios pendientes de enviar |
| `gymtrack.photos` | Lista de fotos (las imágenes van en Filesystem) |
| `gymtrack.gym` | Mi gimnasio (nombre, coordenadas y radio) |

## Documentación

- [docs/api.md](docs/api.md): endpoints, JSON, errores y base de datos.
- [docs/auditoria.md](docs/auditoria.md): pruebas, errores encontrados y auditoría del código generado con IA.
- [docs/ia-log.md](docs/ia-log.md): prompts y decisiones de cada sección.
- [docs/bitacora-problemas.md](docs/bitacora-problemas.md): problemas y soluciones.
- [docs/guia-defensa.md](docs/guia-defensa.md): cómo agregar o modificar un endpoint en vivo.
- [CHANGELOG.md](CHANGELOG.md): cambios por versión.

## Avance

- [x] Unidad I · versión 1.0
- [x] Unidad II · versión 2.0 (Connected Ionic App)
- [x] Unidad III · 1: geolocalización
- [x] Unidad III · 2: sensores
- [x] Unidad III · 3: contexto
- [x] Unidad III · 4: integración, pruebas y auditoría
- [x] Versión 3.0 (Context-Aware Ionic App)

## Autor

Yosvanny Gerardo Bañuelos Flores · Ingeniería en Software, Universidad Politécnica de Durango
