# GymTrack

**Versión 1.0.0**

Aplicación móvil para consultar rutinas de gimnasio, ver sus ejercicios y llevar el registro de los entrenamientos realizados. Funciona sin conexión.

## Objetivo

Desarrollar una aplicación móvil que permita a los usuarios consultar rutinas de entrenamiento, visualizar ejercicios con sus series, repeticiones y peso recomendado, y registrar sus actividades físicas, facilitando el seguimiento de sus entrenamientos.

## Tecnologías

- Ionic 9 (componentes standalone)
- Angular 22
- TypeScript
- Capacitor 9 (para generar la app Android)
- Capacitor Preferences (persistencia local)
- Capacitor Network (detección de conexión)
- Capacitor Camera y Filesystem (fotos de progreso)
- Git

## Funcionalidades de la versión 1.0

- Navegación con pestañas entre Inicio y Mis rutinas
- Crear, consultar, editar y eliminar rutinas (con validaciones)
- Registrar entrenamientos con cronómetro y series por marcar
- Persistencia local: los datos se conservan al cerrar la app
- Catálogo de ejercicios descargado de internet y guardado en caché
- Operación sin conexión con aviso al usuario y actualización al reconectar
- Manejo de errores con mensajes y recuperación ante fallos al guardar

## Cómo ejecutarlo

Requisitos: Node.js 24 o superior (Angular funciona desde 22.22, pero la herramienta de Capacitor 9 pide 24).

```bash
npm install
npm install -g @ionic/cli   # solo la primera vez
ionic serve
```

También funciona con `npm start` (abre en `http://localhost:4200`). Para verlo como teléfono, abre DevTools en el navegador y activa la vista móvil (Ctrl+Shift+M).

## Generar el APK (Android)

Requisitos: Android Studio con el SDK de Android 37 (Android Studio lo instala si falta) y Node.js 24.

```bash
npm install
npm run build:android      # compila la app y la copia al proyecto Android
npx cap open android       # abre el proyecto en Android Studio
```

En Android Studio: **Build → Generate App Bundles or APKs → Generate APKs**. El archivo queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

Para probar en un teléfono conectado por USB (con depuración USB activada): `npx cap run android`.

## Vistas

| Vista | Ruta | Qué muestra |
| --- | --- | --- |
| Inicio | `/tabs/home` | Bienvenida, rutina del día, entrenamientos completados, minutos entrenados y accesos rápidos |
| Mis rutinas | `/tabs/routines` | Lista de rutinas con grupo muscular, número de ejercicios y duración |
| Detalle de rutina | `/tabs/routines/:id` | Ejercicios con series, repeticiones, peso recomendado, descanso; botones para editar y eliminar |
| Entrenamiento en curso | `/tabs/routines/:id/workout` | Cronómetro, series por marcar y botón para guardar el entrenamiento |
| Progreso | `/tabs/progress` | Fotos de progreso: cámara, galería, visor y comparador antes/después |
| Nueva / editar rutina | `/tabs/routines/new` · `/tabs/routines/:id/edit` | Formulario con validaciones para crear o modificar una rutina y sus ejercicios |

## Estructura

```
src/app/
├── core/
│   ├── models/        Interfaces del modelo de datos
│   ├── data/          Datos simulados (mock-data.ts)
│   └── services/      Acceso a datos: RoutineService (CRUD), ExerciseService, WorkoutService, StorageService
├── pages/
│   ├── tabs/          Barra inferior de navegación
│   ├── home/          Inicio
│   ├── routines/      Mis rutinas
│   ├── routine-detail/ Detalle de rutina
│   ├── routine-form/  Crear y editar rutinas
│   └── workout/       Entrenamiento en curso
├── shared/components/ Componentes reutilizables (tarjeta de rutina)
├── app.routes.ts      Rutas de la aplicación
└── app.config.ts      Configuración de Ionic, router e idioma (es-MX)
docs/
├── evidencias/        Capturas de ejecución
└── ia-log.md          Bitácora de uso de IA
```

## Modelo de datos

```mermaid
classDiagram
    class User {
      id: number
      name: string
      weeklyGoal: number
    }
    class Routine {
      id: number
      name: string
      description: string
      muscleGroup: MuscleGroup
      level: Level
      durationMin: number
      exercises: RoutineExercise[]
    }
    class RoutineExercise {
      exerciseId: number
      sets: number
      repetitions: number
      weight: number
      restSec: number
    }
    class Exercise {
      id: number
      name: string
      muscleGroup: MuscleGroup
      equipment: string
    }
    class WorkoutSession {
      id: number
      routineId: number
      date: string
      durationMin: number
      completed: boolean
    }
    Routine "1" *-- "many" RoutineExercise
    RoutineExercise "many" --> "1" Exercise
    WorkoutSession "many" --> "1" Routine
```

- **Exercise** es el catálogo: cada ejercicio existe una sola vez.
- **RoutineExercise** indica cómo se hace un ejercicio dentro de una rutina (series, repeticiones, peso, descanso). Así un mismo ejercicio puede usarse en varias rutinas con distinta carga.
- **WorkoutSession** registra cada entrenamiento realizado.
- Por ahora hay un solo usuario y los datos son simulados (`src/app/core/data/mock-data.ts`).

## Servicios de acceso a datos

Las páginas nunca leen los datos directamente: todo pasa por los servicios de `src/app/core/services/`.

| Servicio | Responsabilidad | Métodos |
| --- | --- | --- |
| `RoutineService` | CRUD de rutinas | `getAll`, `getById`, `create`, `update`, `delete` |
| `ExerciseService` | Catálogo de ejercicios descargado de internet con caché | `getAll`, `getById`, `loadCache`, `refresh` |
| `WorkoutService` | Usuario y entrenamientos registrados | `sessions`, `getUser`, `add` |
| `StorageService` | Lectura y escritura en almacenamiento local | `get`, `set`, `remove` |
| `NetworkService` | Estado de la conexión a internet | `online`, `init` |

`RoutineService` guarda las rutinas en un `signal`, así que la lista, el detalle y el inicio se actualizan solos después de crear, editar o eliminar. También valida los datos (nombre obligatorio, al menos un ejercicio, series y repeticiones mayores a 0) y lanza un error con mensaje si algo no es válido.

![Diagrama de clases](docs/diagrama-clases.png)

## Persistencia local

Los datos se guardan con [Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences): en Android usa SharedPreferences y en el navegador `localStorage`. Así la información no se pierde al cerrar la aplicación.

| Clave | Contenido |
| --- | --- |
| `gymtrack.routines` | Rutinas (JSON) |
| `gymtrack.sessions` | Entrenamientos registrados (JSON) |

- Al abrir la app, `provideAppInitializer` en `app.config.ts` carga ambas claves antes de mostrar la primera pantalla.
- La primera vez que se abre no hay nada guardado, así que se guardan las rutinas y entrenamientos de ejemplo.
- Cada operación de crear, editar o eliminar actualiza el `signal` y después guarda la lista completa.
- Para empezar de cero en el navegador: DevTools → Application → Local Storage → borrar las claves `CapacitorStorage.gymtrack.*`.

## Operación sin conexión y manejo de errores

**Detección de conexión.** `NetworkService` usa Capacitor Network. Sin conexión aparece un aviso fijo ("Sin conexión · usando datos guardados") y un mensaje; al volver la conexión, la app avisa y actualiza el catálogo sola.

**Estrategia de caché.** El catálogo de ejercicios se descarga de [`public/api/exercises.json`](public/api/exercises.json) en GitHub:

1. Al abrir la app se muestra la última versión guardada en caché (o el catálogo incluido en la app si nunca se ha descargado).
2. Si hay conexión, se descarga en segundo plano con un límite de 6 segundos y se actualiza la caché.
3. Si la descarga falla, la app sigue con la versión guardada y en Inicio se muestra el motivo.

Las rutinas y los entrenamientos son locales, así que todo el CRUD funciona sin conexión.

**Manejo de errores.**

| Falla | Qué hace la app |
| --- | --- |
| Sin internet | Usa la caché, muestra el aviso y desactiva el botón de actualizar |
| Servidor lento o caído | Corta a los 6 s o ante un error HTTP y muestra el motivo en Inicio |
| Catálogo con formato inválido | Lo rechaza y conserva la versión anterior |
| Error al guardar en el dispositivo | Revierte el cambio en pantalla y muestra un mensaje |
| Datos guardados dañados | Los ignora y carga los datos de ejemplo |
| Cualquier otro error | `GlobalErrorHandler` lo registra y muestra un mensaje |

Los problemas encontrados durante el desarrollo están en [docs/bitacora-problemas.md](docs/bitacora-problemas.md).

## Unidad II: arquitectura cliente-servidor

La app es cliente de una API REST propia (Node.js + Express + SQLite) que está en la carpeta [`server/`](server/README.md). La documentación de endpoints, métodos HTTP, modelo JSON y base de datos está en [docs/api.md](docs/api.md).

**Para correr todo** (dos terminales):

```bash
npm run api        # terminal 1: API en http://localhost:3000/api
ionic serve        # terminal 2: la app
```

| Operación en la app | Petición |
| --- | --- |
| Abrir Mis rutinas o deslizar hacia abajo | `GET /api/routines` |
| Crear rutina | `POST /api/routines` |
| Guardar el formulario de edición | `PUT /api/routines/:id` |
| Tocar el nombre en el detalle para renombrar | `PATCH /api/routines/:id` |
| Eliminar rutina | `DELETE /api/routines/:id` |
| Terminar un entrenamiento | `POST /api/sessions` |

- `src/environments/environment.ts`: URL de la API para el navegador (`localhost`) y para Android (`10.0.2.2` en el emulador o la IP de la PC en un teléfono).
- `src/app/core/api/gym-api.service.ts`: un método por endpoint, con límite de tiempo y errores convertidos a `ApiError`.
- `src/app/core/ui-feedback.service.ts`: muestra "Cargando…" durante cada petición y un mensaje con el resultado o el error.
- Si la API no responde, los cambios se guardan en el teléfono y se envían después (ver Sincronización).

## Sincronización local-remota

La app funciona primero con lo guardado en el teléfono y sincroniza con la API en segundo plano.

1. Cada cambio (crear, editar, renombrar, eliminar, registrar entrenamiento) se aplica al instante en el teléfono y se agrega a una **cola de pendientes** (`OutboxService`, guardada en Preferences).
2. `SyncService` envía la cola en orden cuando hay conexión. Si varios cambios son de la misma rutina, se juntan: crear y renombrar sin conexión se envía como un solo `POST`.
3. Después descarga rutinas y entrenamientos (`GET`) y los combina con lo que siga pendiente.
4. Se sincroniza al abrir la app, después de cada cambio, al recuperar la conexión, al deslizar la lista, al tocar el indicador de estado y cada 30 s si quedan pendientes.

**Indicadores:** "En línea · sincronizado", "Sin conexión · N cambios pendientes", "Servidor no disponible", "Sincronizando…", la etiqueta "Pendiente" en cada rutina o entrenamiento que aún no llega al servidor y el aviso fijo "Sin conexión".

![Proceso de sincronización](docs/diagrama-sincronizacion.png)

## Fotos de progreso (multimedia)

Pestaña **Progreso**:

- **Agregar foto:** con la cámara (`Camera.takePhoto`) o desde la galería (`Camera.chooseFromGallery`), con una nota opcional como el peso.
- **Guardado:** la imagen se copia a la carpeta privada de la app con `Filesystem` (`photos/<id>.jpeg`) y la lista con fecha y nota en Preferences. Las fotos no se envían al servidor.
- **Galería responsiva:** cuadrícula que pasa de 2 columnas en teléfono a más en tablet; al tocar una foto se abre en grande para editar la nota o eliminarla.
- **Antes / después:** componente interactivo (`BeforeAfterComponent`) con dos fotos encimadas y una barra que se arrastra con el dedo, el mouse o las flechas del teclado.

En Android el plugin de cámara no necesita permisos extra (usa el selector de fotos del sistema). Después de instalar los plugins hay que correr `npx cap sync android`.

## Video de bienvenida

Al abrir la app se muestra un video corto que se quita solo a los 5 segundos (o al tocarlo). Para cambiarlo, reemplaza `public/media/meme.mp4` (MP4 H.264, de preferencia menos de 5 MB). Si el archivo no existe, simplemente no se muestra.

## Capturas

| Inicio | Mis rutinas | Detalle de rutina |
| --- | --- | --- |
| ![Inicio](docs/evidencias/01-inicio.png) | ![Rutinas](docs/evidencias/02-rutinas.png) | ![Detalle](docs/evidencias/03-detalle-rutina.png) |

## Uso de IA y bitácoras

- [docs/ia-log.md](docs/ia-log.md): prompts utilizados en cada sección y qué código generado por IA se aceptó, modificó o descartó.
- [docs/bitacora-problemas.md](docs/bitacora-problemas.md): problemas encontrados durante el desarrollo y cómo se resolvieron.
- [CHANGELOG.md](CHANGELOG.md): cambios de cada versión.

## Avance por secciones

- [x] Sección 1: proyecto base, tres vistas y modelo inicial de datos
- [x] Sección 2: servicios con operaciones CRUD
- [x] Sección 3: persistencia local
- [x] Sección 4: operación offline y manejo de errores
- [x] Versión 1.0: APK, video y bitácora final
- [x] Unidad II · 1: diseño de arquitectura cliente-servidor
- [x] Unidad II · 2: consumo de la API REST
- [x] Unidad II · 3: sincronización local-remota
- [x] Unidad II · 4: elemento multimedia
- [ ] Versión 2.0

## Autor

Yosvanny Gerardo Bañuelos Flores · Ingeniería en Software, Universidad Politécnica de Durango
