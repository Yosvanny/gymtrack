import { Injectable, computed, inject, signal } from '@angular/core';
import { Capacitor, PermissionState } from '@capacitor/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { LOCATION_MESSAGES, LocationErrorKind, classifyLocationError, distanceMeters } from '../context/geo';
import { StorageService } from './storage.service';

const GYM_KEY = 'gymtrack.gym';
export const GYM_RADIUS_M = 150;

export interface Fix {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface GymPlace {
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
}

/**
 * Ubicación con Capacitor Geolocation.
 * - El permiso solo se pide cuando el usuario toca "Obtener mi ubicación" (nunca al abrir la app).
 * - Si ya estaba concedido, al abrir la app se empieza a seguir la ubicación sin preguntar.
 * - Guarda "mi gimnasio" en Preferences y calcula la distancia hasta él.
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  private storage = inject(StorageService);
  private watchId: string | null = null;

  readonly permission = signal<PermissionState | 'unknown'>('unknown');
  readonly position = signal<Fix | null>(null);
  readonly errorKind = signal<LocationErrorKind | null>(null);
  readonly error = computed(() => {
    const kind = this.errorKind();
    return kind ? LOCATION_MESSAGES[kind] : null;
  });
  readonly locating = signal(false);
  readonly gym = signal<GymPlace | null>(null);

  readonly distance = computed(() => {
    const gym = this.gym();
    const pos = this.position();
    return gym && pos ? distanceMeters(gym, pos) : null;
  });

  /** null si falta el gimnasio o la ubicación. */
  readonly inGym = computed(() => {
    const d = this.distance();
    const gym = this.gym();
    return d === null || !gym ? null : d <= gym.radius;
  });

  async init(): Promise<void> {
    this.gym.set(await this.storage.get<GymPlace>(GYM_KEY));
    try {
      const status = await Geolocation.checkPermissions();
      const granted = status.location === 'granted' || status.coarseLocation === 'granted';
      this.permission.set(granted ? 'granted' : status.location);
      if (granted) await this.watch();
    } catch {
      this.permission.set('unknown'); // el navegador no tiene la API de permisos
    }
    // Con la app en segundo plano se deja de seguir la ubicación para no gastar batería.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.stopWatch();
      else if (this.permission() === 'granted') void this.watch();
    });
  }

  /** Acción del usuario: pide permiso si hace falta y obtiene la ubicación actual. */
  async locate(): Promise<boolean> {
    this.locating.set(true);
    this.errorKind.set(null);
    try {
      // En Android se pide el permiso explícitamente. En el navegador requestPermissions no existe:
      // el propio navegador pregunta al llamar a getCurrentPosition.
      if (Capacitor.isNativePlatform()) {
        const status = await Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
        // En Android 12+ el usuario puede elegir "ubicación aproximada": también sirve (con menos precisión).
        const granted = status.location === 'granted' || status.coarseLocation === 'granted';
        this.permission.set(granted ? 'granted' : status.location);
        if (!granted) throw { code: 'OS-PLUG-GLOC-0003' };
      }
      const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      this.setPosition(position);
      this.permission.set('granted');
      await this.watch();
      return true;
    } catch (error) {
      // Si falla por algo pasajero pero el seguimiento dio una ubicación hace menos de 30 s, se usa esa.
      const kind = classifyLocationError(error);
      const last = this.position();
      if (last && (kind === 'timeout' || kind === 'unavailable') && Date.now() - last.timestamp < 30_000) return true;
      this.fail(error);
      return false;
    } finally {
      this.locating.set(false);
    }
  }

  async saveGym(name: string): Promise<void> {
    const pos = this.position();
    if (!pos) throw new Error('Primero obtén tu ubicación.');
    const gym: GymPlace = { name: name.trim() || 'Mi gimnasio', latitude: pos.latitude, longitude: pos.longitude, radius: GYM_RADIUS_M };
    await this.storage.set(GYM_KEY, gym);
    this.gym.set(gym);
  }

  async clearGym(): Promise<void> {
    await this.storage.remove(GYM_KEY);
    this.gym.set(null);
  }

  /** Sigue la ubicación mientras la app está abierta (para que las reglas de contexto se actualicen). */
  private async watch(): Promise<void> {
    if (this.watchId) return;
    try {
      this.watchId = await Geolocation.watchPosition(
        { enableHighAccuracy: true, timeout: 20000, minimumUpdateInterval: 10000 },
        (position, error) => (position ? this.setPosition(position) : this.failWhileWatching(error)),
      );
    } catch (error) {
      this.fail(error);
    }
  }

  private async stopWatch(): Promise<void> {
    if (!this.watchId) return;
    const id = this.watchId;
    this.watchId = null;
    await Geolocation.clearWatch({ id }).catch(() => undefined);
  }

  private setPosition(p: Position): void {
    const { latitude, longitude, accuracy } = p.coords;
    this.position.set({ latitude, longitude, accuracy, timestamp: p.timestamp });
    this.errorKind.set(null);
  }

  /**
   * Un error pasajero del seguimiento (tiempo agotado, sin señal un momento) no se muestra si ya hay
   * una ubicación: se conserva la última. Permiso rechazado o GPS apagado sí se muestran.
   */
  private failWhileWatching(error: unknown): void {
    const kind = classifyLocationError(error);
    if (this.position() && (kind === 'timeout' || kind === 'unavailable')) return;
    this.fail(error);
  }

  private fail(error: unknown): void {
    const kind = classifyLocationError(error);
    console.warn('Error de ubicación', error);
    this.errorKind.set(kind);
    if (kind === 'denied') this.permission.set('denied');
  }
}
