# GymTrack

Aplicación móvil para consultar rutinas de gimnasio, ver sus ejercicios y llevar el registro de los entrenamientos realizados.

## Objetivo

Desarrollar una aplicación móvil que permita a los usuarios consultar rutinas de entrenamiento, visualizar ejercicios con sus series, repeticiones y peso recomendado, y registrar sus actividades físicas, facilitando el seguimiento de sus entrenamientos.

## Tecnologías

- Ionic 9 (componentes standalone)
- Angular 22
- TypeScript
- Capacitor 9 (para generar la app Android)
- Capacitor Preferences (persistencia local)
- Git

## Cómo ejecutarlo

Requisitos: Node.js 22.22 o superior.

```bash
npm install
npm install -g @ionic/cli   # solo la primera vez
ionic serve
```

También funciona con `npm start` (abre en `http://localhost:4200`). Para verlo como teléfono, abre DevTools en el navegador y activa la vista móvil (Ctrl+Shift+M).

## Vistas

| Vista | Ruta | Qué muestra |
| --- | --- | --- |
| Inicio | `/tabs/home` | Bienvenida, rutina del día, entrenamientos completados, minutos entrenados y accesos rápidos |
| Mis rutinas | `/tabs/routines` | Lista de rutinas con grupo muscular, número de ejercicios y duración |
| Detalle de rutina | `/tabs/routines/:id` | Ejercicios con series, repeticiones, peso recomendado, descanso; botones para editar y eliminar |
| Entrenamiento en curso | `/tabs/routines/:id/workout` | Cronómetro, series por marcar y botón para guardar el entrenamiento |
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
| `ExerciseService` | Catálogo de ejercicios (solo lectura) | `getAll`, `getById` |
| `WorkoutService` | Usuario y entrenamientos registrados | `sessions`, `getUser`, `add` |
| `StorageService` | Lectura y escritura en almacenamiento local | `get`, `set`, `remove` |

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

## Capturas

| Inicio | Mis rutinas | Detalle de rutina |
| --- | --- | --- |
| ![Inicio](docs/evidencias/01-inicio.png) | ![Rutinas](docs/evidencias/02-rutinas.png) | ![Detalle](docs/evidencias/03-detalle-rutina.png) |

## Uso de IA

Los prompts utilizados y qué código generado por IA se aceptó, modificó o descartó están en [docs/ia-log.md](docs/ia-log.md).

## Avance por secciones

- [x] Sección 1: proyecto base, tres vistas y modelo inicial de datos
- [x] Sección 2: servicios con operaciones CRUD
- [x] Sección 3: persistencia local
- [ ] Sección 4: operación offline y manejo de errores
- [ ] Versión 1.0: APK, video y bitácora final

## Autor

Yosvanny Gerardo Bañuelos Flores · Ingeniería en Software, Universidad Politécnica de Durango
