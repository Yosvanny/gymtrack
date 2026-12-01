import { Injectable, inject, signal } from '@angular/core';
import { Routine, RoutineData } from '../models';
import { OutboxService } from '../sync/outbox.service';
import { StorageService } from './storage.service';

const CACHE_KEY = 'gymtrack.routines';

/**
 * Rutinas guardadas en el teléfono (persistencia local).
 * Cada cambio se aplica aquí al instante y se agrega a la cola de pendientes;
 * SyncService se encarga de enviarlo a la API y de traer los datos del servidor.
 */
@Injectable({ providedIn: 'root' })
export class RoutineService {
  private storage = inject(StorageService);
  private outbox = inject(OutboxService);
  private readonly _routines = signal<Routine[]>([]);
  /** id temporal (negativo) → id asignado por el servidor. */
  private readonly realIds = new Map<number, number>();

  readonly routines = this._routines.asReadonly();

  async loadCache(): Promise<void> {
    const cached = await this.storage.get<Routine[]>(CACHE_KEY);
    if (cached) this._routines.set(cached);
  }

  getAll(): Routine[] {
    return this._routines();
  }

  /** Acepta también el id temporal de una rutina creada sin conexión que ya se sincronizó. */
  getById(id: number): Routine | undefined {
    const realId = this.realIds.get(id) ?? id;
    return this._routines().find((r) => r.id === realId);
  }

  // ---------- Cambios locales (se envían después con SyncService) ----------

  async create(data: RoutineData): Promise<Routine> {
    this.validate(data);
    const routine: Routine = { ...structuredClone(data), id: -Date.now() }; // id temporal hasta que responda la API
    await this.setAll([...this._routines(), routine]);
    await this.outbox.add({ kind: 'routine.create', id: routine.id, data: structuredClone(data) });
    return routine;
  }

  async update(id: number, data: RoutineData): Promise<Routine> {
    this.validate(data);
    const routine: Routine = { ...structuredClone(data), id };
    await this.setAll(this._routines().map((r) => (r.id === id ? routine : r)));
    await this.outbox.add({ kind: 'routine.update', id, data: structuredClone(data) });
    return routine;
  }

  async rename(id: number, name: string): Promise<Routine> {
    const current = this.getById(id);
    if (!current) throw new Error('La rutina ya no existe.');
    if (!name.trim()) throw new Error('La rutina necesita un nombre.');
    const routine = { ...current, name: name.trim() };
    await this.setAll(this._routines().map((r) => (r.id === current.id ? routine : r)));
    await this.outbox.add({ kind: 'routine.patch', id: current.id, changes: { name: routine.name } });
    return routine;
  }

  async delete(id: number): Promise<void> {
    await this.setAll(this._routines().filter((r) => r.id !== id));
    await this.outbox.add({ kind: 'routine.delete', id });
  }

  // ---------- Respuestas del servidor (las llama SyncService) ----------

  /** La API creó la rutina: se cambia el id temporal por el real. */
  async confirmCreated(tempId: number, created: Routine): Promise<void> {
    this.realIds.set(tempId, created.id);
    await this.setAll(this._routines().map((r) => (r.id === tempId ? created : r)));
  }

  async confirmUpdated(updated: Routine): Promise<void> {
    await this.setAll(this._routines().map((r) => (r.id === updated.id ? updated : r)));
  }

  /** La API ya no tiene esa rutina (la borraron en otro lado): se quita también aquí. */
  async removeLocal(id: number): Promise<void> {
    await this.setAll(this._routines().filter((r) => r.id !== id));
  }

  /**
   * Reemplaza la lista con la del servidor, pero respeta lo que sigue pendiente:
   * rutinas creadas sin conexión, cambios sin enviar y eliminaciones sin enviar.
   */
  async mergeFromServer(server: Routine[]): Promise<void> {
    const pendingDelete = this.outbox.idsPendingDelete();
    const pendingUpdate = this.outbox.idsPendingUpdate();
    const local = new Map(this._routines().map((r) => [r.id, r]));
    const merged = server
      .filter((r) => !pendingDelete.has(r.id))
      .map((r) => (pendingUpdate.has(r.id) && local.has(r.id) ? local.get(r.id)! : r));
    const createdOffline = this._routines().filter((r) => r.id < 0);
    await this.setAll([...merged, ...createdOffline]);
  }

  private async setAll(list: Routine[]): Promise<void> {
    this._routines.set(list);
    await this.storage.set(CACHE_KEY, list);
  }

  private validate(data: RoutineData): void {
    if (!data.name.trim()) throw new Error('La rutina necesita un nombre.');
    if (data.durationMin <= 0) throw new Error('La duración debe ser mayor a 0.');
    if (data.exercises.length === 0) throw new Error('Agrega al menos un ejercicio.');
    if (data.exercises.some((e) => e.sets <= 0 || e.repetitions <= 0)) {
      throw new Error('Cada ejercicio necesita al menos 1 serie y 1 repetición.');
    }
  }
}
