import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { ApiError } from '../api/api-error';
import { GymApiService } from '../api/gym-api.service';
import { ExerciseService } from '../services/exercise.service';
import { NetworkService } from '../services/network.service';
import { RoutineService } from '../services/routine.service';
import { WorkoutService } from '../services/workout.service';
import { OutboxEntry, OutboxService } from './outbox.service';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'server-unavailable';

export interface SyncResult {
  /** Cambios enviados al servidor en esta sincronización. */
  sent: number;
  /** Cambios que siguen en la cola. */
  pending: number;
  /** true si se pudo hablar con el servidor. */
  ok: boolean;
}

const RETRY_EVERY_MS = 30_000;

/**
 * Sincronización local ↔ remota.
 * 1. Envía la cola de pendientes en orden (POST, PUT, PATCH, DELETE).
 * 2. Descarga del servidor rutinas y entrenamientos (GET) y los combina con lo local.
 * Se ejecuta al abrir la app, después de cada cambio, al recuperar la conexión,
 * al deslizar la lista hacia abajo y cada 30 s si quedan pendientes.
 */
@Injectable({ providedIn: 'root' })
export class SyncService {
  private api = inject(GymApiService);
  private outbox = inject(OutboxService);
  private network = inject(NetworkService);
  private routines = inject(RoutineService);
  private workouts = inject(WorkoutService);
  private exercises = inject(ExerciseService);

  private running: Promise<SyncResult> | null = null;
  private serverReachable = signal(true);

  readonly syncing = signal(false);
  readonly lastSync = signal<string | null>(null);
  readonly lastError = signal<string | null>(null);
  readonly pending = this.outbox.size;

  /** Estado que se muestra en la interfaz. */
  readonly status = computed<SyncStatus>(() => {
    if (!this.network.online()) return 'offline';
    if (this.syncing()) return 'syncing';
    if (!this.serverReachable()) return 'server-unavailable';
    return 'synced';
  });

  constructor() {
    // Al recuperar la conexión, enviar lo pendiente sin esperar a que el usuario haga algo.
    let wasOnline = this.network.online();
    effect(() => {
      const online = this.network.online();
      if (online && !wasOnline) void this.sync();
      wasOnline = online;
    });
    setInterval(() => {
      if (this.pending() > 0 && this.network.online()) void this.sync();
    }, RETRY_EVERY_MS);
  }

  /** Si ya hay una sincronización en curso, devuelve esa misma. */
  sync(): Promise<SyncResult> {
    this.running ??= this.run().finally(() => (this.running = null));
    return this.running;
  }

  /**
   * Aplica un cambio local y trata de sincronizarlo de inmediato.
   * synced = false significa que quedó guardado en el teléfono y se enviará después.
   */
  async save<T>(change: () => Promise<T>): Promise<{ value: T; synced: boolean }> {
    const value = await change();
    const result = await this.sync();
    return { value, synced: result.ok && result.pending === 0 };
  }

  private async run(): Promise<SyncResult> {
    if (!this.network.online()) {
      return { sent: 0, pending: this.pending(), ok: false };
    }
    this.syncing.set(true);
    try {
      const sent = await this.pushPending();
      await this.pullFromServer();
      this.serverReachable.set(true);
      this.lastSync.set(new Date().toISOString());
      this.lastError.set(null);
      return { sent, pending: this.pending(), ok: true };
    } catch (error) {
      // Solo llegan aquí los problemas de conexión: lo pendiente se queda en la cola.
      this.serverReachable.set(false);
      this.lastError.set((error as Error).message);
      return { sent: 0, pending: this.pending(), ok: false };
    } finally {
      this.syncing.set(false);
    }
  }

  // ---------- 1. Enviar pendientes ----------

  private async pushPending(): Promise<number> {
    let sent = 0;
    while (this.outbox.queue().length > 0) {
      const op = this.outbox.queue()[0];
      this.outbox.inFlight = op.opId;
      try {
        await this.send(op);
        sent++;
      } catch (error) {
        if (error instanceof ApiError && error.isConnectionProblem) throw error;
        // El servidor rechazó el cambio (400, 404...): se descarta para no bloquear la cola.
        await this.handleRejected(op, error as Error);
      } finally {
        this.outbox.inFlight = null;
      }
      await this.outbox.remove(op.opId);
    }
    return sent;
  }

  private async send(op: OutboxEntry): Promise<void> {
    switch (op.kind) {
      case 'routine.create': {
        const created = await this.api.createRoutine(op.data);
        await this.routines.confirmCreated(op.id, created);
        await this.workouts.replaceRoutineId(op.id, created.id);
        await this.outbox.replaceRoutineId(op.id, created.id);
        return;
      }
      case 'routine.update':
        return this.routines.confirmUpdated(await this.api.replaceRoutine(op.id, op.data));
      case 'routine.patch':
        return this.routines.confirmUpdated(await this.api.patchRoutine(op.id, op.changes));
      case 'routine.delete':
        try {
          await this.api.deleteRoutine(op.id);
        } catch (error) {
          if (!(error instanceof ApiError && error.code === 'NOT_FOUND')) throw error;
        }
        return;
      case 'session.create':
        return this.workouts.confirmCreated(op.id, await this.api.createSession(op.data));
    }
  }

  private async handleRejected(op: OutboxEntry, error: Error): Promise<void> {
    console.warn('El servidor rechazó un cambio pendiente', op, error);
    if (error instanceof ApiError && error.code === 'NOT_FOUND' && op.kind.startsWith('routine.')) {
      await this.routines.removeLocal(op.id); // ya no existe en el servidor
    }
    this.lastError.set(`Un cambio no se pudo aplicar en el servidor: ${error.message}`);
  }

  // ---------- 2. Descargar del servidor ----------

  private async pullFromServer(): Promise<void> {
    const [routines, sessions] = await Promise.all([this.api.getRoutines(), this.api.getSessions()]);
    await this.routines.mergeFromServer(routines);
    await this.workouts.mergeFromServer(sessions);
    void this.exercises.refresh();
  }
}
