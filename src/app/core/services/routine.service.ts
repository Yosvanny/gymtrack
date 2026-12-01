import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../api/api-error';
import { GymApiService } from '../api/gym-api.service';
import { Routine, RoutineData } from '../models';
import { StorageService } from './storage.service';

const CACHE_KEY = 'gymtrack.routines';

/**
 * Rutinas: la API es la fuente de verdad y el teléfono guarda una copia (caché)
 * para mostrar algo al instante y cuando no hay conexión.
 *   GET    → refresh()
 *   POST   → create()
 *   PUT    → update()
 *   PATCH  → rename()
 *   DELETE → delete()
 */
@Injectable({ providedIn: 'root' })
export class RoutineService {
  private api = inject(GymApiService);
  private storage = inject(StorageService);
  private readonly _routines = signal<Routine[]>([]);

  readonly routines = this._routines.asReadonly();
  /** true mientras se consulta la API. */
  readonly loading = signal(false);
  /** Fecha de la última consulta correcta a la API. */
  readonly lastSync = signal<string | null>(null);
  /** Mensaje del último error al consultar la API (null si todo bien). */
  readonly lastError = signal<string | null>(null);

  /** Muestra lo guardado en el teléfono mientras llega la respuesta de la API. */
  async loadCache(): Promise<void> {
    const cached = await this.storage.get<Routine[]>(CACHE_KEY);
    if (cached) this._routines.set(cached);
  }

  getAll(): Routine[] {
    return this._routines();
  }

  getById(id: number): Routine | undefined {
    return this._routines().find((r) => r.id === id);
  }

  // GET /api/routines
  async refresh(): Promise<boolean> {
    this.loading.set(true);
    try {
      this._routines.set(await this.api.getRoutines());
      this.lastSync.set(new Date().toISOString());
      this.lastError.set(null);
      await this.saveCache();
      return true;
    } catch (error) {
      this.lastError.set((error as Error).message);
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  // POST /api/routines
  async create(data: RoutineData): Promise<Routine> {
    this.validate(data);
    const created = await this.api.createRoutine(data);
    this._routines.update((list) => [...list, created]);
    await this.saveCache();
    return created;
  }

  // PUT /api/routines/:id
  async update(id: number, data: RoutineData): Promise<Routine> {
    this.validate(data);
    const updated = await this.api.replaceRoutine(id, data);
    this.replaceLocal(updated);
    await this.saveCache();
    return updated;
  }

  // PATCH /api/routines/:id
  async rename(id: number, name: string): Promise<Routine> {
    if (!name.trim()) throw new Error('La rutina necesita un nombre.');
    const updated = await this.api.patchRoutine(id, { name: name.trim() });
    this.replaceLocal(updated);
    await this.saveCache();
    return updated;
  }

  // DELETE /api/routines/:id
  async delete(id: number): Promise<void> {
    try {
      await this.api.deleteRoutine(id);
    } catch (error) {
      // Si ya no existía en el servidor, el resultado es el mismo: se quita de la lista.
      if (!(error instanceof ApiError && error.code === 'NOT_FOUND')) throw error;
    }
    this._routines.update((list) => list.filter((r) => r.id !== id));
    await this.saveCache();
  }

  private replaceLocal(routine: Routine): void {
    this._routines.update((list) => list.map((r) => (r.id === routine.id ? routine : r)));
  }

  /** La copia local es solo caché: si no se puede guardar, la operación en el servidor ya fue correcta. */
  private async saveCache(): Promise<void> {
    try {
      await this.storage.set(CACHE_KEY, this._routines());
    } catch (error) {
      console.warn('No se pudo actualizar la caché de rutinas', error);
    }
  }

  /** Misma validación que el servidor, para avisar antes de enviar la petición. */
  private validate(data: RoutineData): void {
    if (!data.name.trim()) throw new Error('La rutina necesita un nombre.');
    if (data.durationMin <= 0) throw new Error('La duración debe ser mayor a 0.');
    if (data.exercises.length === 0) throw new Error('Agrega al menos un ejercicio.');
    if (data.exercises.some((e) => e.sets <= 0 || e.repetitions <= 0)) {
      throw new Error('Cada ejercicio necesita al menos 1 serie y 1 repetición.');
    }
  }
}
