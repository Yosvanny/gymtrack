import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/**
 * Persistencia local con Capacitor Preferences.
 * En Android guarda en SharedPreferences y en el navegador en localStorage.
 * Los datos se guardan como JSON bajo una clave.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  /** Devuelve null si no hay nada guardado o si lo guardado está dañado. */
  async get<T>(key: string): Promise<T | null> {
    try {
      const { value } = await Preferences.get({ key });
      return value ? (JSON.parse(value) as T) : null;
    } catch (error) {
      console.warn(`No se pudo leer "${key}" del almacenamiento`, error);
      return null;
    }
  }

  async set<T>(key: string, data: T): Promise<void> {
    try {
      await Preferences.set({ key, value: JSON.stringify(data) });
    } catch (error) {
      console.error(`No se pudo guardar "${key}"`, error);
      throw new Error('No se pudo guardar la información en el dispositivo.');
    }
  }

  async remove(key: string): Promise<void> {
    await Preferences.remove({ key });
  }
}
