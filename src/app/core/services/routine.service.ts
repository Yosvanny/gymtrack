import { Injectable, inject, signal } from '@angular/core';
import { MOCK_ROUTINES } from '../data/mock-data';
import { Routine, RoutineData } from '../models';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'gymtrack.routines';

/**
 * Acceso a datos de rutinas con operaciones CRUD persistentes.
 * La lista vive en un signal para que la interfaz se actualice sola,
 * y cada cambio se guarda en almacenamiento local.
 */
@Injectable({ providedIn: 'root' })
export class RoutineService {
  private storage = inject(StorageService);
  private readonly _routines = signal<Routine[]>([]);

  /** Lista de rutinas de solo lectura; las páginas se actualizan solas cuando cambia. */
  readonly routines = this._routines.asReadonly();

  /** Se ejecuta una vez al abrir la app. La primera vez guarda las rutinas de ejemplo. */
  async load(): Promise<void> {
    const saved = await this.storage.get<Routine[]>(STORAGE_KEY);
    if (saved) {
      this._routines.set(saved);
    } else {
      this._routines.set(structuredClone(MOCK_ROUTINES));
      await this.save();
    }
  }

  // READ
  getAll(): Routine[] {
    return this._routines();
  }

  getById(id: number): Routine | undefined {
    return this._routines().find((r) => r.id === id);
  }

  // CREATE
  async create(data: RoutineData): Promise<Routine> {
    this.validate(data);
    const routine: Routine = { ...structuredClone(data), id: this.nextId() };
    await this.commit([...this._routines(), routine]);
    return routine;
  }

  // UPDATE
  async update(id: number, data: RoutineData): Promise<Routine> {
    this.validate(data);
    if (!this.getById(id)) {
      throw new Error('La rutina que intentas editar ya no existe.');
    }
    const updated: Routine = { ...structuredClone(data), id };
    await this.commit(this._routines().map((r) => (r.id === id ? updated : r)));
    return updated;
  }

  // DELETE
  async delete(id: number): Promise<void> {
    if (!this.getById(id)) {
      throw new Error('La rutina que intentas eliminar ya no existe.');
    }
    await this.commit(this._routines().filter((r) => r.id !== id));
  }

  /**
   * Aplica el cambio en pantalla y lo guarda. Si el guardado falla,
   * regresa la lista a como estaba para que lo que se ve coincida con lo guardado.
   */
  private async commit(next: Routine[]): Promise<void> {
    const previous = this._routines();
    this._routines.set(next);
    try {
      await this.save();
    } catch {
      this._routines.set(previous);
      throw new Error('No se pudo guardar el cambio en el dispositivo. Intenta de nuevo.');
    }
  }

  private async save(): Promise<void> {
    await this.storage.set(STORAGE_KEY, this._routines());
  }

  private nextId(): number {
    return Math.max(0, ...this._routines().map((r) => r.id)) + 1;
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
