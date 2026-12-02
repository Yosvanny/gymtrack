/**
 * Cuenta repeticiones a partir del acelerómetro (se prueba con `npm run test:unit`).
 *
 * En reposo la magnitud de la aceleración con gravedad es ~9.81 m/s². Al mover el teléfono
 * con fuerza (por ejemplo en un curl con el teléfono en la mano) se aleja de ese valor.
 * Una repetición se cuenta cuando la diferencia supera `high` y, para contar la siguiente,
 * primero tiene que volver por debajo de `low` (histéresis) y pasar un tiempo mínimo.
 */
export const GRAVITY = 9.81;

export class RepCounter {
  count = 0;
  private armed = true;
  private lastRepAt = -Infinity;
  private readonly high: number;
  private readonly low: number;
  private readonly minIntervalMs: number;

  constructor(high = 3, low = 1.2, minIntervalMs = 500) {
    this.high = high;
    this.low = low;
    this.minIntervalMs = minIntervalMs;
  }

  /** Recibe la magnitud en m/s² y el tiempo en ms. Devuelve true si contó una repetición. */
  feed(magnitude: number, timeMs: number): boolean {
    const delta = Math.abs(magnitude - GRAVITY);
    if (this.armed && delta > this.high && timeMs - this.lastRepAt >= this.minIntervalMs) {
      this.count++;
      this.armed = false;
      this.lastRepAt = timeMs;
      return true;
    }
    if (!this.armed && delta < this.low) this.armed = true;
    return false;
  }

  reset(): void {
    this.count = 0;
    this.armed = true;
    this.lastRepAt = -Infinity;
  }
}

export function magnitude(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}
