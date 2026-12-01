# GymTrack

**Versión 2.0.0** · Connected Ionic App

Aplicación móvil para consultar rutinas de gimnasio, registrar entrenamientos y llevar fotos de progreso. Es cliente de una API REST propia, funciona sin conexión y sincroniza los cambios cuando vuelve la red.

## Objetivo

Desarrollar una aplicación móvil que permita a los usuarios consultar rutinas de entrenamiento, visualizar ejercicios con sus series, repeticiones y peso recomendado, y registrar sus actividades físicas, facilitando el seguimiento de sus entrenamientos.

## Tecnologías

| Parte | Tecnología |
| --- | --- |
| App móvil | Ionic 9, Angular 22, TypeScript |
| Nativo | Capacitor 9 (Android) con Preferences, Network, Camera y Filesystem |
| API REST | Node.js 24, Express 5 |
| Base de datos | SQLite (`node:sqlite`) |
| Control de versiones | Git y GitHub |

## Funcionalidades de la versión 2.0

| Requisito | Dónde está |
| --- | --- |
| Arquitectura cliente-servidor | App Ionic ↔ API REST en [`server/`](server/README.md) ↔ SQLite |
| API REST documentada | [docs/api.md](docs/api.md) |
| CRUD remoto | Rutinas con GET, POST, PUT, PATCH y DELETE; entrenamientos con GET y POST |
| Persistencia local | Capacitor Preferences (rutinas, entrenamientos, catálogo, cola de pendientes, fotos) |
| Sincronización | `SyncService` + `OutboxService`: cola de cambios pendientes que se envía al reconectar |
| Manejo de errores de red | Límite de 8 s, mensajes por tipo de error, reintento automático e indicador de estado |
| Elemento multimedia | Fotos de progreso con cámara o galería y comparador antes/después; video de bienvenida |
| Interfaz funcional | 3 pestañas (Inicio, Rutinas, Progreso), 7 vistas, diseño responsivo |
| Bitácoras | [docs/ia-log.md](docs/ia-log.md) (IA) y [docs/bitacora-problemas.md](docs/bitacora-problemas.md) (problemas) |

## Cómo ejecutarlo

Requisitos: Node.js 24 o superior.

```bash
npm install
npm --prefix server install   # solo la primera vez
```

Se necesitan **dos terminales**:

```bash
npm run api        # terminal 1: API en http://localhost:3000/api
npm start          # terminal 2: la app en http://localhost:4200
```

Para verlo como teléfono, abre DevTools en el navegador y activa la vista móvil (Ctrl+Shift+M).

## Android

Requisitos: Android Studio con el SDK de Android y al menos un emulador creado en *Device Manager*.

```bash
npm run api                 # la API debe estar encendida
npm run build:android       # compila la app y la copia a android/
npx cap run android         # elige el emulador o teléfono y abre la app
```

- **Emulador:** no hay que cambiar nada; la app usa `http://10.0.2.2:3000/api`, que apunta a la PC.
- **Teléfono físico:** debe estar en la misma Wi-Fi que la PC. Cambia `nativeApiUrl` en `src/environments/environment.ts` por la IP de la PC (`ipconfig`), por ejemplo `http://192.168.1.70:3000/api`, y vuelve a correr `npm run build:android`.
- **APK:** `npx cap open android` y en Android Studio **Build → Generate App Bundles or APKs → Generate APKs**. Queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

## Arquitectura

![Arquitectura cliente-servidor](docs/diagrama-cliente-servidor.png)

La app nunca espera al servidor para mostrar algo: lee y escribe primero en el teléfono y sincroniza con la API en segundo plano.

| Operación en la app | Petición |
| --- | --- |
| Abrir la app, deslizar la lista, tocar el indicador | `GET /api/routines`, `GET /api/sessions`, `GET /api/exercises` |
| Crear rutina | `POST /api/routines` |
| Guardar el formulario de edición | `PUT /api/routines/:id` |
| Tocar el nombre en el detalle para renombrar | `PATCH /api/routines/:id` |
| Eliminar rutina | `DELETE /api/routines/:id` |
| Terminar un entrenamiento | `POST /api/sessions` |

## Sincronización local-remota

1. Cada cambio se aplica al instante en el teléfono y se agrega a una **cola de pendientes** (`OutboxService`, guardada en Preferences).
2. `SyncService` envía la cola en orden cuando hay conexión. Varios cambios de la misma rutina se juntan: crear y renombrar sin conexión se envía como un solo `POST`.
3. Las rutinas creadas sin conexión usan un id temporal negativo; al confirmarse se cambian por el id del servidor.
4. Después descarga rutinas y entrenamientos (`GET`) y los combina con lo que siga pendiente.
5. Se sincroniza al abrir la app, después de cada cambio, al recuperar la conexión, al deslizar la lista, al tocar el indicador y cada 30 s si quedan pendientes.

![Proceso de sincronización](docs/diagrama-sincronizacion.png)

## Manejo de errores de red

| Falla | Qué hace la app |
| --- | --- |
| Sin internet | Aviso fijo "Sin conexión", los cambios quedan pendientes y se envían al reconectar |
| Servidor apagado o inalcanzable | Indicador "Servidor no disponible", reintento cada 30 s |
| Servidor lento | Corta la petición a los 8 s (`TIMEOUT`) y la reintenta después |
| Datos rechazados por la API (400) | Descarta ese cambio y lo registra para no bloquear la cola (la app valida lo mismo antes de guardar) |
| Recurso que ya no existe (404) | Lo quita del teléfono |
| Error al guardar en el dispositivo | Revierte el cambio en pantalla y muestra un mensaje |
| Cualquier otro error | `GlobalErrorHandler` lo registra y muestra un mensaje |

Todas las respuestas de error de la API usan el mismo formato: `{ "error": { "code", "message" } }`.

## Multimedia

- **Fotos de progreso** (pestaña Progreso): cámara (`Camera.takePhoto`) o galería (`Camera.chooseFromGallery`), con una nota opcional como el peso. La imagen se copia a la carpeta privada de la app con `Filesystem`.
- **Comparador antes/después:** dos fotos encimadas y una barra que se arrastra con el dedo, el mouse o las flechas del teclado.
- **Video de bienvenida:** en Inicio, se quita solo a los 5 segundos o al tocarlo (`public/media/meme.mp4`).

## Vistas

| Vista | Ruta | Qué muestra |
| --- | --- | --- |
| Inicio | `/tabs/home` | Estado de sincronización, rutina del día, estadísticas, catálogo y últimos entrenamientos |
| Mis rutinas | `/tabs/routines` | Lista de rutinas con etiqueta "Pendiente" si aún no llegan al servidor |
| Detalle de rutina | `/tabs/routines/:id` | Ejercicios con series, repeticiones, peso y descanso; renombrar, editar y eliminar |
| Nueva / editar rutina | `/tabs/routines/new` · `/tabs/routines/:id/edit` | Formulario con validaciones |
| Entrenamiento en curso | `/tabs/routines/:id/workout` | Cronómetro y series por marcar |
| Progreso | `/tabs/progress` | Galería de fotos, visor y comparador antes/después |

## Estructura

```
src/app/
├── core/
│   ├── api/           GymApiService (un método por endpoint) y ApiError
│   ├── sync/          OutboxService (cola de pendientes) y SyncService
│   ├── services/      Rutinas, entrenamientos, ejercicios, fotos, red y almacenamiento
│   ├── models/        Interfaces del modelo de datos
│   ├── data/          Usuario y catálogo incluido en la app
│   ├── ui-feedback.service.ts   "Cargando…" y mensajes
│   └── global-error-handler.ts
├── pages/             home, routines, routine-detail, routine-form, workout, progress, tabs
└── shared/components/ Tarjeta de rutina, estado de sincronización, aviso sin conexión,
                       video de bienvenida, comparador antes/después
server/src/            API REST (ver server/README.md)
docs/                  API, diagramas, bitácoras, guía de defensa y evidencias
```

## Modelo de datos

![Diagrama de clases](docs/diagrama-clases.png)

- **Exercise** es el catálogo: cada ejercicio existe una sola vez.
- **RoutineExercise** indica cómo se hace un ejercicio dentro de una rutina (series, repeticiones, peso, descanso).
- **WorkoutSession** registra cada entrenamiento realizado.
- **ProgressPhoto** guarda la ruta de la foto, la fecha y la nota (solo en el teléfono).

En el servidor el modelo se guarda en SQLite: ver [docs/api.md](docs/api.md#base-de-datos-sqlite).

## Persistencia local

| Clave (Preferences) | Contenido |
| --- | --- |
| `gymtrack.routines` | Rutinas |
| `gymtrack.sessions` | Entrenamientos |
| `gymtrack.exercises.cache` | Catálogo de ejercicios |
| `gymtrack.outbox` | Cambios pendientes de enviar |
| `gymtrack.photos` | Lista de fotos de progreso (las imágenes van en `Filesystem`) |

Para empezar de cero en el navegador: DevTools → Application → Local Storage → borrar las claves `CapacitorStorage.gymtrack.*`. En el servidor: `npm --prefix server run reset-db`.

## Capturas

| Inicio | Mis rutinas | Detalle de rutina |
| --- | --- | --- |
| ![Inicio](docs/evidencias/01-inicio.png) | ![Rutinas](docs/evidencias/02-rutinas.png) | ![Detalle](docs/evidencias/03-detalle-rutina.png) |

Más evidencias por sección en [docs/evidencias/](docs/evidencias/).

## Documentación

- [docs/api.md](docs/api.md): endpoints, métodos HTTP, modelo JSON, errores y base de datos.
- [server/README.md](server/README.md): cómo ejecutar la API y agregar un endpoint.
- [docs/guia-defensa.md](docs/guia-defensa.md): guía para modificar o agregar un endpoint y su consumo.
- [docs/ia-log.md](docs/ia-log.md): prompts usados y qué se aceptó, modificó o descartó.
- [docs/bitacora-problemas.md](docs/bitacora-problemas.md): problemas encontrados y su solución.
- [CHANGELOG.md](CHANGELOG.md): cambios de cada versión.

## Avance

- [x] Unidad I · Secciones 1 a 4 y versión 1.0
- [x] Unidad II · 1: diseño de arquitectura cliente-servidor
- [x] Unidad II · 2: consumo de la API REST
- [x] Unidad II · 3: sincronización local-remota
- [x] Unidad II · 4: elemento multimedia
- [x] Versión 2.0

## Autor

Yosvanny Gerardo Bañuelos Flores · Ingeniería en Software, Universidad Politécnica de Durango
