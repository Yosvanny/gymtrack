import { Injectable, computed, inject, signal } from '@angular/core';
import { GymApiService } from '../api/gym-api.service';
import { MOCK_USER } from '../data/mock-data';
import { User, WorkoutSession } from '../models';
import { StorageService } from './storage.service';

const CACHE_KEY = 'gymtrack.sessions';

/** Entrenamientos registrados: se consultan y se crean en la API, con copia local. */
@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private api = inject(GymApiService);
  private storage = inject(StorageService);
  private readonly _sessions = signal<WorkoutSession[]>([]);

  /** Entrenamientos ordenados del más reciente al más antiguo. */
  readonly sessions = computed(() =>
    [...this._sessions()].sort((a, b) => b.date.localeCompare(a.date)),
  );

  async loadCache(): Promise<void> {
    const cached = await this.storage.get<WorkoutSession[]>(CACHE_KEY);
    if (cached) this._sessions.set(cached);
  }

  getUser(): User {
    return MOCK_USER;
  }

  // GET /api/sessions
  async refresh(): Promise<boolean> {
    try {
      this._sessions.set(await this.api.getSessions());
      await this.saveCache();
      return true;
    } catch {
      return false;
    }
  }

  // POST /api/sessions
  async add(routineId: number, durationMin: number): Promise<WorkoutSession> {
    const created = await this.api.createSession({
      routineId,
      date: new Date().toISOString(),
      durationMin: Math.max(1, durationMin),
      completed: true,
    });
    this._sessions.update((list) => [...list, created]);
    await this.saveCache();
    return created;
  }

  private async saveCache(): Promise<void> {
    try {
      await this.storage.set(CACHE_KEY, this._sessions());
    } catch (error) {
      console.warn('No se pudo actualizar la caché de entrenamientos', error);
    }
  }
}
