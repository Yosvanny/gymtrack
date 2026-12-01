export type MuscleGroup =
  | 'Pecho'
  | 'Espalda'
  | 'Pierna'
  | 'Hombro'
  | 'Brazo'
  | 'Core'
  | 'Cuerpo completo';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Pecho',
  'Espalda',
  'Pierna',
  'Hombro',
  'Brazo',
  'Core',
  'Cuerpo completo',
];

/** Ejercicio del catálogo. Existe una sola vez y se reutiliza en varias rutinas. */
export interface Exercise {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
}

/** Cómo se realiza un ejercicio dentro de una rutina concreta. */
export interface RoutineExercise {
  exerciseId: number;
  sets: number;
  repetitions: number;
  weight: number; // kg recomendados
  restSec: number;
}
