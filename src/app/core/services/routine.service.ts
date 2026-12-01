import { Injectable } from '@angular/core';
import { Exercise, Routine, User, WorkoutSession } from '../models';
import { MOCK_EXERCISES, MOCK_ROUTINES, MOCK_SESSIONS, MOCK_USER } from '../data/mock-data';

/**
 * Punto único de acceso a los datos. Las páginas nunca leen los datos simulados directamente,
 * así en las siguientes secciones solo cambia este servicio (CRUD y persistencia).
 */
@Injectable({ providedIn: 'root' })
export class RoutineService {
  getUser(): User {
    return MOCK_USER;
  }

  getRoutines(): Routine[] {
    return MOCK_ROUTINES;
  }

  getRoutineById(id: number): Routine | undefined {
    return MOCK_ROUTINES.find((r) => r.id === id);
  }

  getExerciseById(id: number): Exercise | undefined {
    return MOCK_EXERCISES.find((e) => e.id === id);
  }

  getSessions(): WorkoutSession[] {
    return [...MOCK_SESSIONS].sort((a, b) => b.date.localeCompare(a.date));
  }

  /** Rutina sugerida para hoy: la siguiente en la lista después de la última realizada. */
  getTodayRoutine(): Routine {
    const last = this.getSessions()[0];
    const routines = this.getRoutines();
    if (!last) return routines[0];
    const index = routines.findIndex((r) => r.id === last.routineId);
    return routines[(index + 1) % routines.length];
  }
}
