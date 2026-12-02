import { Injectable, computed, effect, inject } from '@angular/core';
import { MotionService } from '../sensors/motion.service';
import { BatteryService } from '../services/battery.service';
import { LocationService } from '../services/location.service';
import { NetworkService } from '../services/network.service';
import { AppContext, decide } from './rules';

/** Junta las variables de contexto y aplica las reglas de rules.ts. */
@Injectable({ providedIn: 'root' })
export class ContextService {
  private location = inject(LocationService);
  private network = inject(NetworkService);
  private battery = inject(BatteryService);
  private motion = inject(MotionService);

  readonly context = computed<AppContext>(() => ({
    inGym: this.location.inGym(),
    online: this.network.online(),
    batteryLevel: this.battery.level(),
    charging: this.battery.charging(),
  }));

  readonly decisions = computed(() => decide(this.context()));

  constructor() {
    // R3: con batería baja se pausa el acelerómetro.
    effect(() => {
      if (this.decisions().powerSaving && ['on', 'waiting'].includes(this.motion.status())) {
        void this.motion.stop('paused');
      }
    });
  }
}
