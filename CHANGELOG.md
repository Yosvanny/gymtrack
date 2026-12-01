# Cambios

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
