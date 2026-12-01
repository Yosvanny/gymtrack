# Bitácora de uso de IA

Herramienta utilizada: Claude (Anthropic), en conversación dentro del proyecto "App móvil".

Las capturas de cada conversación están en `docs/evidencias/prompts/`.

---

## Sección 1: Creación del proyecto Ionic asistido por IA

### Prompt 1: Definición y revisión del proyecto

**Fecha:** 19 de noviembre de 2026

**Prompt (resumen):** Le compartí a la IA la definición completa del proyecto: nombre (GymTrack), objetivo, tecnologías (Ionic, Angular, TypeScript, Git), las tres vistas planeadas (Inicio, Mis rutinas, Detalle de rutina), la estructura de carpetas, un primer modelo de datos con `User`, `Routine` y `Exercise`, y le pedí: *"quiero aterrizar la idea, cómo ves la idea, ya que este es un proyecto de desarrollo de una app móvil de una materia de la universidad"*. También adjunté cuatro capturas de apps de gimnasio como referencia de diseño.

**Respuesta de la IA:** Validó el alcance y señaló tres problemas en el modelo de datos, además de proponer un calendario por semanas.

| Propuesta de la IA | Decisión | Motivo |
| --- | --- | --- |
| Separar `Exercise` (catálogo) de `RoutineExercise` (series, repeticiones, peso) | **Aceptado** | En mi modelo original, si "Sentadilla" aparecía en dos rutinas con distinto peso había que duplicarla. |
| Agregar la entidad `WorkoutSession` para registrar entrenamientos | **Aceptado** | El objetivo de la app es registrar entrenamientos y el modelo no tenía dónde guardarlos. |
| Cambiar `duration` por `durationMin` y `muscleGroup` de `string` a un tipo cerrado (`MuscleGroup`) | **Aceptado** | Evita valores inválidos y deja clara la unidad. |
| Quitar la relación usuario → rutinas (`userId`) mientras no haya login | **Aceptado** | Con un solo usuario simulado esa relación no aporta nada todavía. |
| Usar tema oscuro con un solo color de acento e iconos en lugar de fotos | **Aceptado** | Elegí el lima de la primera referencia. |
| Cuarta vista "Entrenamiento en curso" | **Pospuesto** | Se implementa junto con el registro de entrenamientos (secciones 2 y 3). |

### Prompt 2: Generación del proyecto base

**Fecha:** 1 de diciembre de 2026

**Prompt:** *"Empieza con la sección 1"*, después de pasarle a la IA los requisitos de la sección: proyecto Ionic + Angular funcionando, repositorio Git, al menos tres páginas, modelo inicial de datos, capturas, README, evidencia de prompts y explicación del código aceptado, modificado o descartado.

**Respuesta de la IA:** Generó el proyecto completo: configuración de Ionic, rutas con tabs, los modelos, datos simulados, `RoutineService`, las tres páginas, una tarjeta reutilizable de rutina, el tema oscuro y este README.

| Código generado | Decisión | Detalle |
| --- | --- | --- |
| Modelos en `core/models` y datos simulados en `core/data/mock-data.ts` | **Aceptado** | 13 ejercicios, 3 rutinas y 4 entrenamientos de ejemplo. |
| `RoutineService` como único acceso a los datos | **Aceptado** | Las páginas no leen los datos simulados directamente; en la sección 3 solo cambia el servicio. |
| Rutas con tabs (`/tabs/home`, `/tabs/routines`, `/tabs/routines/:id`) | **Aceptado** | El detalle queda dentro del tab de Rutinas y conserva la barra inferior. |
| Creación con `ionic start gymtrack tabs` | **Descartado** | La descarga de la plantilla falló (`TAR_BAD_ARCHIVE`). Se creó con Angular CLI y se agregó `@ionic/angular` manualmente; el resultado es la misma estructura. |
| Imports desde `@ionic/angular/standalone` | **Modificado** | Daba error de compilación: en Ionic 9 los componentes standalone se importan desde `@ionic/angular`. |
| Botón "Ver rutina" con `color="dark"` | **Modificado** | Con la paleta oscura de Ionic el color `dark` se ve blanco; se cambió por un botón negro con estilos propios. |
| Fechas con el pipe `date` | **Modificado** | Salían en inglés ("Mon 30 Nov"); se registró el idioma `es-MX` en `app.config.ts`. |
| Cuatro recuadros de resumen en el detalle (duración, ejercicios, series, nivel) | **Modificado** | La palabra "Principiante" no cabía; el nivel pasó a una etiqueta bajo el título. |
| Botón "Comenzar entrenamiento" funcional | **Pospuesto** | Por ahora muestra un aviso; el registro real llega en las secciones 2 y 3. |

### Prompt 3: (pendiente)

> Agrega aquí tu tercer prompt real, por ejemplo cuando le pidas a la IA que te explique alguna parte del código o que revise un error al ejecutarlo en tu computadora. Incluye la fecha, el prompt, qué respondió y qué aceptaste, modificaste o descartaste.
