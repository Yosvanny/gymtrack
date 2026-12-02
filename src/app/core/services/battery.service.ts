import { Injectable, signal } from '@angular/core';
import { Device } from '@capacitor/device';

/** Nivel de batería con Capacitor Device (en el navegador usa navigator.getBattery si existe). */
@Injectable({ providedIn: 'root' })
export class BatteryService {
  readonly level = signal<number | null>(null);
  readonly charging = signal<boolean | null>(null);

  async init(): Promise<void> {
    await this.read();
    setInterval(() => void this.read(), 60_000);
  }

  async read(): Promise<void> {
    try {
      const info = await Device.getBatteryInfo();
      this.level.set(typeof info.batteryLevel === 'number' ? info.batteryLevel : null);
      this.charging.set(typeof info.isCharging === 'boolean' ? info.isCharging : null);
    } catch {
      // Sin información de batería: la regla de ahorro simplemente no se activa.
    }
  }
}
