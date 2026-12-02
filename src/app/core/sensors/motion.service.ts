import { Injectable, computed, signal } from '@angular/core';
import { Capacitor, PluginListenerHandle } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Motion } from '@capacitor/motion';
import { RepCounter, magnitude } from './rep-counter';

export type MotionStatus = 'off' | 'waiting' | 'on' | 'unavailable' | 'denied' | 'paused';

interface Reading {
  x: number;
  y: number;
  z: number;
}

/** Permiso de movimiento: lo piden iOS 13+ y Chrome 158+ en el navegador. Android no lo pide. */
type MotionEventWithPermission = typeof DeviceMotionEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

/**
 * Acelerómetro con Capacitor Motion (evento "accel" = devicemotion).
 * Muestra la aceleración en X, Y, Z y cuenta repeticiones con RepCounter.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private handle: PluginListenerHandle | null = null;
  private counter = new RepCounter();
  private noDataTimer: ReturnType<typeof setTimeout> | null = null;

  readonly status = signal<MotionStatus>('off');
  readonly reading = signal<Reading | null>(null);
  readonly magnitude = computed(() => {
    const r = this.reading();
    return r ? magnitude(r.x, r.y, r.z) : null;
  });
  /** Últimas 60 magnitudes para la gráfica. */
  readonly history = signal<number[]>([]);
  readonly reps = signal(0);

  async start(): Promise<void> {
    if (this.handle) return;
    const motionEvent = (typeof DeviceMotionEvent !== 'undefined' ? DeviceMotionEvent : undefined) as MotionEventWithPermission | undefined;
    if (!motionEvent) {
      this.status.set('unavailable');
      return;
    }
    // En Android (WebView) no se pide: el sistema no exige permiso para el acelerómetro.
    if (Capacitor.getPlatform() !== 'android' && typeof motionEvent.requestPermission === 'function') {
      try {
        if ((await motionEvent.requestPermission()) !== 'granted') {
          this.status.set('denied');
          return;
        }
      } catch {
        this.status.set('denied');
        return;
      }
    }
    this.status.set('waiting');
    this.handle = await Motion.addListener('accel', (event) => {
      const a = event.accelerationIncludingGravity;
      if (a?.x == null || a.y == null || a.z == null) return;
      this.onReading({ x: a.x, y: a.y, z: a.z });
    });
    // Si en 3 s no llega ningún dato, el dispositivo no tiene acelerómetro (por ejemplo una PC).
    this.noDataTimer = setTimeout(() => {
      if (this.status() === 'waiting') void this.stop('unavailable');
    }, 3000);
  }

  async stop(status: MotionStatus = 'off'): Promise<void> {
    if (this.noDataTimer) clearTimeout(this.noDataTimer);
    await this.handle?.remove();
    this.handle = null;
    this.status.set(status);
  }

  resetReps(): void {
    this.counter.reset();
    this.reps.set(0);
  }

  private onReading(r: Reading): void {
    this.status.set('on');
    this.reading.set(r);
    const m = magnitude(r.x, r.y, r.z);
    this.history.update((h) => [...h.slice(-59), m]);
    if (this.counter.feed(m, Date.now())) {
      this.reps.set(this.counter.count);
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
    }
  }
}
