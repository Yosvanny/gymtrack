import { Injectable, signal } from '@angular/core';
import { MOCK_ROUTINES } from '../data/mock-data';
import { Routine, RoutineData } from '../models';

/**
 * Acceso a datos de rutinas con operaciones CRUD.
 * Los datos viven en memoria (signal) a partir de los datos simulados;
 * en la sección 3 este servicio pasará a guardarlos en almacenamiento local.
 */
@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly _routines = signal<Routine[]>(structuredClone(MOCK_ROUTINES));

  /** Lista de rutinas de solo lectura; las páginas se actualizan solas cuando cambia. */
  readonly routines = this._routines.asReadonly();

  // READ
  getAll(): Routine[] {
    return this._routines();
  }

  getById(id: number): Routine | undefined {
    return this._routines().find((r) => r.id === id);
  }

  // CREATE
  create(data: RoutineData): Routine {
    this.validate(data);
    const routine: Routine = { ...structuredClone(data), id: this.nextId() };
    this._routines.update((list) => [...list, routine]);
    return routine;
  }

  // UPDATE
  update(id: number, data: RoutineData): Routine {
    this.validate(data);
    if (!this.getById(id)) {
      throw new Error('La rutina que intentas editar ya no existe.');
    }
    const updated: Routine = { ...structuredClone(data), id };
    this._routines.update((list) => list.map((r) => (r.id === id ? updated : r)));
    return updated;
  }

  // DELETE
  delete(id: number): void {
    if (!this.getById(id)) {
      throw new Error('La rutina que intentas eliminar ya no existe.');
    }
    this._routines.update((list) => list.filter((r) => r.id !== id));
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
