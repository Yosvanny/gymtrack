import { Injectable, computed, inject, signal } from '@angular/core';
import { MOCK_USER } from '../data/mock-data';
import { User, WorkoutSession } from '../models';
import { OutboxService } from '../sync/outbox.service';
import { StorageService } from './storage.service';

const CACHE_KEY = 'gymtrack.sessions';

/** Entrenamientos guardados en el teléfono; SyncService los envía y los descarga del servidor. */
@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private storage = inject(StorageService);
  private outbox = inject(OutboxService);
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

  async add(routineId: number, durationMin: number): Promise<WorkoutSession> {
    const data = { routineId, date: new Date().toISOString(), durationMin: Math.max(1, durationMin), completed: true };
    const session: WorkoutSession = { ...data, id: -Date.now() };
    await this.setAll([...this._sessions(), session]);
    await this.outbox.add({ kind: 'session.create', id: session.id, data });
    return session;
  }

  // ---------- Respuestas del servidor (las llama SyncService) ----------

  async confirmCreated(tempId: number, created: WorkoutSession): Promise<void> {
    await this.setAll(this._sessions().map((s) => (s.id === tempId ? created : s)));
  }

  /** La rutina creada sin conexión ya tiene id real: se actualiza en sus entrenamientos. */
  async replaceRoutineId(tempId: number, realId: number): Promise<void> {
    await this.setAll(this._sessions().map((s) => (s.routineId === tempId ? { ...s, routineId: realId } : s)));
  }

  async mergeFromServer(server: WorkoutSession[]): Promise<void> {
    const createdOffline = this._sessions().filter((s) => s.id < 0);
    await this.setAll([...server, ...createdOffline]);
  }

  private async setAll(list: WorkoutSession[]): Promise<void> {
    this._sessions.set(list);
    await this.storage.set(CACHE_KEY, list);
  }
}
