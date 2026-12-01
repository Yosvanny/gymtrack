/**
 * Configuración de la API.
 * - apiUrl: navegador (ionic serve) en la misma PC que el servidor.
 * - nativeApiUrl: app instalada en Android.
 *     Emulador:  http://10.0.2.2:3000/api
 *     Teléfono:  http://<IP de tu PC en la red Wi-Fi>:3000/api  (ej. http://192.168.1.70:3000/api)
 */
export const environment = {
  apiUrl: 'http://localhost:3000/api',
  nativeApiUrl: 'http://10.0.2.2:3000/api',
  /** Tiempo máximo de espera por respuesta, en milisegundos. */
  requestTimeoutMs: 8000,
};
