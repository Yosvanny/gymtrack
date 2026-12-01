import { Injectable, computed, inject, signal } from '@angular/core';
import { MOCK_SESSIONS, MOCK_USER } from '../data/mock-data';
import { User, WorkoutSession } from '../models';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'gymtrack.sessions';

/** Usuario y entrenamientos registrados, guardados en almacenamiento local. */
@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private storage = inject(StorageService);
  private readonly _sessions = signal<WorkoutSession[]>([]);

  /** Entrenamientos ordenados del más reciente al más antiguo. */
  readonly sessions = computed(() =>
    [...this._sessions()].sort((a, b) => b.date.localeCompare(a.date)),
  );

  async load(): Promise<void> {
    const saved = await this.storage.get<WorkoutSession[]>(STORAGE_KEY);
    if (saved) {
      this._sessions.set(saved);
    } else {
      this._sessions.set(structuredClone(MOCK_SESSIONS));
      await this.save();
    }
  }

  getUser(): User {
    return MOCK_USER;
  }

  /** Registra un entrenamiento terminado. */
  async add(routineId: number, durationMin: number): Promise<WorkoutSession> {
    const session: WorkoutSession = {
      id: Math.max(0, ...this._sessions().map((s) => s.id)) + 1,
      routineId,
      date: new Date().toISOString(),
      durationMin: Math.max(1, durationMin),
      completed: true,
    };
    const previous = this._sessions();
    this._sessions.set([...previous, session]);
    try {
      await this.save();
    } catch {
      this._sessions.set(previous);
      throw new Error('No se pudo guardar el entrenamiento en el dispositivo.');
    }
    return session;
  }

  private async save(): Promise<void> {
    await this.storage.set(STORAGE_KEY, this._sessions());
  }
}
