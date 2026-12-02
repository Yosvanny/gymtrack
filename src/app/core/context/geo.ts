/** Funciones de ubicación sin dependencias de Angular ni Capacitor (se prueban con `npm run test:unit`). */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Distancia en metros entre dos puntos (fórmula de Haversine). */
export function distanceMeters(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** "35 m" o "2.3 km". */
export function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
}

export type LocationErrorKind = 'denied' | 'disabled' | 'timeout' | 'unavailable';

export const LOCATION_MESSAGES: Record<LocationErrorKind, string> = {
  denied: 'Rechazaste el permiso de ubicación. Actívalo en Ajustes > Apps > GymTrack > Permisos.',
  disabled: 'La ubicación del teléfono está apagada. Actívala desde el panel de ajustes rápidos.',
  timeout: 'No se pudo obtener la ubicación a tiempo. Intenta en un lugar con mejor señal.',
  unavailable: 'No se pudo obtener la ubicación en este momento.',
};

/**
 * Convierte el error del plugin (Android: códigos OS-PLUG-GLOC-xxxx) o del navegador
 * (GeolocationPositionError: 1, 2, 3) en un tipo de error con mensaje para el usuario.
 */
export function classifyLocationError(error: unknown): LocationErrorKind {
  const e = (error ?? {}) as { code?: unknown; message?: unknown };
  const code = String(e.code ?? '');
  const message = String(e.message ?? '').toLowerCase();
  if (code === '1' || code === 'OS-PLUG-GLOC-0003' || message.includes('denied')) return 'denied';
  if (['OS-PLUG-GLOC-0007', 'OS-PLUG-GLOC-0009', 'OS-PLUG-GLOC-0017'].includes(code) || message.includes('not enabled')) {
    return 'disabled';
  }
  if (code === '3' || code === 'OS-PLUG-GLOC-0010' || message.includes('timeout')) return 'timeout';
  return 'unavailable';
}
