import { MuscleGroup, RoutineExercise } from './exercise.model';

export type Level = 'Principiante' | 'Intermedio' | 'Avanzado';

export interface Routine {
  id: number;
  name: string;
  description: string;
  muscleGroup: MuscleGroup;
  level: Level;
  durationMin: number;
  exercises: RoutineExercise[];
}
