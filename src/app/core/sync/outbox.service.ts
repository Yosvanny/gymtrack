import { Injectable, computed, inject, signal } from '@angular/core';
import { RoutineData, WorkoutSession } from '../models';
import { StorageService } from '../services/storage.service';

const STORAGE_KEY = 'gymtrack.outbox';

/** Un cambio hecho en el teléfono que todavía no llega al servidor. */
export type OutboxOp =
  | { kind: 'routine.create'; id: number; data: RoutineData }
  | { kind: 'routine.update'; id: number; data: RoutineData }
  | { kind: 'routine.patch'; id: number; changes: Partial<RoutineData> }
  | { kind: 'routine.delete'; id: number }
  | { kind: 'session.create'; id: number; data: Omit<WorkoutSession, 'id'> };

export type OutboxEntry = OutboxOp & { opId: string; createdAt: string };

/**
 * Cola de cambios pendientes ("outbox"), guardada en el teléfono para que no se pierda al cerrar la app.
 * Antes de agregar un cambio intenta juntarlo con los que ya están en la cola:
 * por ejemplo, crear una rutina y luego renombrarla sin conexión se envía como un solo POST.
 */
@Injectable({ providedIn: 'root' })
export class OutboxService {
  private storage = inject(StorageService);
  private readonly _queue = signal<OutboxEntry[]>([]);

  readonly queue = this._queue.asReadonly();
  /** opId del cambio que se está enviando en este momento: no se debe modificar. */
  inFlight: string | null = null;
  readonly size = computed(() => this._queue().length);

  async load(): Promise<void> {
    this._queue.set((await this.storage.get<OutboxEntry[]>(STORAGE_KEY)) ?? []);
  }

  /** true si la rutina tiene cambios que aún no llegan al servidor. */
  isRoutinePending(id: number): boolean {
    return this._queue().some((op) => op.kind.startsWith('routine.') && op.id === id);
  }

  isSessionPending(id: number): boolean {
    return this._queue().some((op) => op.kind === 'session.create' && op.id === id);
  }

  idsPendingDelete(): Set<number> {
    return new Set(this._queue().filter((op) => op.kind === 'routine.delete').map((op) => op.id));
  }

  idsPendingUpdate(): Set<number> {
    return new Set(
      this._queue()
        .filter((op) => op.kind === 'routine.update' || op.kind === 'routine.patch')
        .map((op) => op.id),
    );
  }

  async add(op: OutboxOp): Promise<void> {
    const queue = [...this._queue()];
    const editable = queue.filter((e) => e.opId !== this.inFlight);
    const sameRoutine = (e: OutboxEntry) =>
      e.kind.startsWith('routine.') && e.id === op.id && e.opId !== this.inFlight;
    const create = editable.find((e) => e.kind === 'routine.create' && e.id === op.id) as
      | Extract<OutboxEntry, { kind: 'routine.create' }>
      | undefined;

    switch (op.kind) {
      case 'routine.update':
        if (create) {
          create.data = op.data; // todavía no existe en el servidor: se envía ya modificada
          return this.save(queue);
        }
        // Un PUT reemplaza todo, así que los cambios anteriores de esa rutina ya no hacen falta.
        return this.save([...queue.filter((e) => !sameRoutine(e)), this.entry(op)]);

      case 'routine.patch': {
        const previous = editable.find(
          (e) => (e.kind === 'routine.create' || e.kind === 'routine.update') && e.id === op.id,
        ) as Extract<OutboxEntry, { kind: 'routine.create' | 'routine.update' }> | undefined;
        if (previous) {
          previous.data = { ...previous.data, ...op.changes };
          return this.save(queue);
        }
        const patch = editable.find((e) => e.kind === 'routine.patch' && e.id === op.id) as
          | Extract<OutboxEntry, { kind: 'routine.patch' }>
          | undefined;
        if (patch) {
          patch.changes = { ...patch.changes, ...op.changes };
          return this.save(queue);
        }
        return this.save([...queue, this.entry(op)]);
      }

      case 'routine.delete':
        if (create) {
          // Se creó y se eliminó sin conexión: el servidor nunca necesita enterarse.
          return this.save(
            queue.filter((e) => !sameRoutine(e) && !(e.kind === 'session.create' && e.data.routineId === op.id)),
          );
        }
        return this.save([...queue.filter((e) => !sameRoutine(e)), this.entry(op)]);

      default:
        return this.save([...queue, this.entry(op)]);
    }
  }

  async remove(opId: string): Promise<void> {
    await this.save(this._queue().filter((e) => e.opId !== opId));
  }

  /** Cuando el servidor asigna el id real a algo creado sin conexión, se corrige en los cambios que siguen. */
  async replaceRoutineId(tempId: number, realId: number): Promise<void> {
    const queue = this._queue().map((e) => {
      if (e.kind.startsWith('routine.') && e.id === tempId) return { ...e, id: realId };
      if (e.kind === 'session.create' && e.data.routineId === tempId) {
        return { ...e, data: { ...e.data, routineId: realId } };
      }
      return e;
    });
    await this.save(queue);
  }

  private entry(op: OutboxOp): OutboxEntry {
    return { ...op, opId: crypto.randomUUID(), createdAt: new Date().toISOString() };
  }

  private async save(queue: OutboxEntry[]): Promise<void> {
    this._queue.set(queue);
    await this.storage.set(STORAGE_KEY, queue);
  }
}
