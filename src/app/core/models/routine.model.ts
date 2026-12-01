import { MuscleGroup, RoutineExercise } from './exercise.model';

export type Level = 'Principiante' | 'Intermedio' | 'Avanzado';

export const LEVELS: Level[] = ['Principiante', 'Intermedio', 'Avanzado'];

export interface Routine {
  id: number;
  name: string;
  description: string;
  muscleGroup: MuscleGroup;
  level: Level;
  durationMin: number;
  exercises: RoutineExercise[];
  /** Fecha de la última modificación (la asigna la API). */
  updatedAt?: string;
}

/** Datos para crear o editar una rutina: todo excepto el id, que asigna el servicio. */
export type RoutineData = Omit<Routine, 'id' | 'updatedAt'>;
