# GymTrack

Aplicación móvil para consultar rutinas de gimnasio, ver sus ejercicios y llevar el registro de los entrenamientos realizados.

## Objetivo

Desarrollar una aplicación móvil que permita a los usuarios consultar rutinas de entrenamiento, visualizar ejercicios con sus series, repeticiones y peso recomendado, y registrar sus actividades físicas, facilitando el seguimiento de sus entrenamientos.

## Tecnologías

- Ionic 9 (componentes standalone)
- Angular 22
- TypeScript
- Capacitor 9 (para generar la app Android)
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
| Detalle de rutina | `/tabs/routines/:id` | Ejercicios con series, repeticiones, peso recomendado, descanso y botón para comenzar |

## Estructura

```
src/app/
├── core/
│   ├── models/        Interfaces del modelo de datos
│   ├── data/          Datos simulados (mock-data.ts)
│   └── services/      RoutineService: único punto de acceso a los datos
├── pages/
│   ├── tabs/          Barra inferior de navegación
│   ├── home/          Inicio
│   ├── routines/      Mis rutinas
│   └── routine-detail/ Detalle de rutina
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

## Capturas

| Inicio | Mis rutinas | Detalle de rutina |
| --- | --- | --- |
| ![Inicio](docs/evidencias/01-inicio.png) | ![Rutinas](docs/evidencias/02-rutinas.png) | ![Detalle](docs/evidencias/03-detalle-rutina.png) |

## Uso de IA

Los prompts utilizados y qué código generado por IA se aceptó, modificó o descartó están en [docs/ia-log.md](docs/ia-log.md).

## Avance por secciones

- [x] Sección 1: proyecto base, tres vistas y modelo inicial de datos
- [ ] Sección 2: servicios con operaciones CRUD
- [ ] Sección 3: persistencia local
- [ ] Sección 4: operación offline y manejo de errores
- [ ] Versión 1.0: APK, video y bitácora final

## Autor

Yosvanny Gerardo Bañuelos Flores · Ingeniería en Software, Universidad Politécnica de Durango
