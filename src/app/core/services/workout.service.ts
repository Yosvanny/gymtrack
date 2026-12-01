import { Injectable, computed, signal } from '@angular/core';
import { MOCK_SESSIONS, MOCK_USER } from '../data/mock-data';
import { User, WorkoutSession } from '../models';

/** Usuario y entrenamientos registrados. */
@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private readonly _sessions = signal<WorkoutSession[]>(structuredClone(MOCK_SESSIONS));

  /** Entrenamientos ordenados del más reciente al más antiguo. */
  readonly sessions = computed(() =>
    [...this._sessions()].sort((a, b) => b.date.localeCompare(a.date)),
  );

  getUser(): User {
    return MOCK_USER;
  }
}
