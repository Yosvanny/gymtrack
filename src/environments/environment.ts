/**
 * Configuración de la API.
 * - Navegador (ionic serve):        http://localhost:3000/api
 * - Emulador de Android:            http://10.0.2.2:3000/api
 * - Teléfono en la misma red Wi-Fi: http://<IP de tu PC>:3000/api
 */
export const environment = {
  apiUrl: 'http://localhost:3000/api',
  /** Tiempo máximo de espera por respuesta, en milisegundos. */
  requestTimeoutMs: 8000,
};
