/** Registro de un entrenamiento realizado por el usuario. */
export interface WorkoutSession {
  id: number;
  routineId: number;
  date: string; // ISO 8601
  durationMin: number;
  completed: boolean;
  /** Fecha de la última modificación (la asigna la API). */
  updatedAt?: string;
}
