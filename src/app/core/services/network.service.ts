import { Injectable, signal } from '@angular/core';
import { Network } from '@capacitor/network';

/** Estado de la conexión a internet. En Android usa el plugin nativo y en el navegador los eventos online/offline. */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private readonly _online = signal(true);
  readonly online = this._online.asReadonly();

  async init(): Promise<void> {
    try {
      const status = await Network.getStatus();
      this._online.set(status.connected);
      await Network.addListener('networkStatusChange', (s) => this._online.set(s.connected));
    } catch (error) {
      // Si el plugin falla, se asume conexión y las peticiones manejan su propio error.
      console.warn('No se pudo leer el estado de la red', error);
    }
  }
}
