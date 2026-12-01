import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/**
 * Persistencia local con Capacitor Preferences.
 * En Android guarda en SharedPreferences y en el navegador en localStorage.
 * Los datos se guardan como JSON bajo una clave.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  async get<T>(key: string): Promise<T | null> {
    const { value } = await Preferences.get({ key });
    return value ? (JSON.parse(value) as T) : null;
  }

  async set<T>(key: string, data: T): Promise<void> {
    await Preferences.set({ key, value: JSON.stringify(data) });
  }

  async remove(key: string): Promise<void> {
    await Preferences.remove({ key });
  }
}
