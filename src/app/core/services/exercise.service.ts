import { Injectable, computed, inject, signal } from '@angular/core';
import { MOCK_EXERCISES } from '../data/mock-data';
import { Exercise } from '../models';
import { NetworkService } from './network.service';
import { StorageService } from './storage.service';

/** Catálogo publicado en el repositorio del proyecto. */
const CATALOG_URL = 'https://raw.githubusercontent.com/Yosvanny/gymtrack/main/public/api/exercises.json';
const CACHE_KEY = 'gymtrack.exercises.cache';
const TIMEOUT_MS = 6000;

export type CatalogSource = 'internet' | 'caché' | 'incluido en la app';

interface CatalogCache {
  savedAt: string;
  exercises: Exercise[];
}

/**
 * Catálogo de ejercicios con estrategia de caché:
 * 1. Al abrir la app se muestra lo que haya en caché (o el catálogo incluido en la app).
 * 2. Si hay conexión, se descarga el catálogo de internet y se actualiza la caché.
 * 3. Si la descarga falla, la app sigue funcionando con la última versión guardada.
 */
@Injectable({ providedIn: 'root' })
export class ExerciseService {
  private storage = inject(StorageService);
  private network = inject(NetworkService);

  private readonly _exercises = signal<Exercise[]>(MOCK_EXERCISES);
  readonly exercises = computed(() => [...this._exercises()].sort((a, b) => a.name.localeCompare(b.name)));

  readonly source = signal<CatalogSource>('incluido en la app');
  readonly updatedAt = signal<string | null>(null);
  readonly lastError = signal<string | null>(null);
  readonly loading = signal(false);

  async loadCache(): Promise<void> {
    const cache = await this.storage.get<CatalogCache>(CACHE_KEY);
    if (cache && this.isValid(cache.exercises)) {
      this._exercises.set(cache.exercises);
      this.source.set('caché');
      this.updatedAt.set(cache.savedAt);
    }
  }

  /** Intenta descargar el catálogo. Devuelve true si se actualizó. */
  async refresh(): Promise<boolean> {
    if (!this.network.online()) {
      this.lastError.set('Sin conexión a internet.');
      return false;
    }
    this.loading.set(true);
    try {
      const response = await fetch(CATALOG_URL, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
      if (!response.ok) throw new Error(`El servidor respondió ${response.status}.`);
      const body = (await response.json()) as { exercises: Exercise[] };
      if (!this.isValid(body.exercises)) throw new Error('El catálogo recibido no tiene el formato esperado.');

      const cache: CatalogCache = { savedAt: new Date().toISOString(), exercises: body.exercises };
      this._exercises.set(cache.exercises);
      this.source.set('internet');
      this.updatedAt.set(cache.savedAt);
      this.lastError.set(null);
      await this.storage.set(CACHE_KEY, cache);
      return true;
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === 'TimeoutError'
          ? 'El servidor tardó demasiado en responder.'
          : error instanceof TypeError
            ? 'No se pudo conectar con el servidor.'
            : (error as Error).message;
      console.warn('No se pudo actualizar el catálogo', error);
      this.lastError.set(message);
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  getAll(): Exercise[] {
    return this.exercises();
  }

  getById(id: number): Exercise | undefined {
    return this._exercises().find((e) => e.id === id);
  }

  private isValid(list: unknown): list is Exercise[] {
    return (
      Array.isArray(list) &&
      list.length > 0 &&
      list.every((e) => typeof e?.id === 'number' && typeof e?.name === 'string')
    );
  }
}
