import { Injectable } from '@angular/core';
import { MOCK_EXERCISES } from '../data/mock-data';
import { Exercise } from '../models';

/** Catálogo de ejercicios (solo lectura). En la sección 4 se descargará de internet y se guardará en caché. */
@Injectable({ providedIn: 'root' })
export class ExerciseService {
  private readonly exercises: Exercise[] = MOCK_EXERCISES;

  getAll(): Exercise[] {
    return [...this.exercises].sort((a, b) => a.name.localeCompare(b.name));
  }

  getById(id: number): Exercise | undefined {
    return this.exercises.find((e) => e.id === id);
  }
}
