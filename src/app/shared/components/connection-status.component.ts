import { Component, effect, inject } from '@angular/core';
import { IonIcon, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline } from 'ionicons/icons';
import { ExerciseService } from '../../core/services/exercise.service';
import { NetworkService } from '../../core/services/network.service';
import { RoutineService } from '../../core/services/routine.service';
import { WorkoutService } from '../../core/services/workout.service';

/** Aviso fijo mientras no hay conexión y mensajes al perderla o recuperarla. */
@Component({
  selector: 'app-connection-status',
  imports: [IonIcon],
  template: `
    @if (!network.online()) {
      <div class="banner" role="status">
        <ion-icon name="cloud-offline-outline" />
        Sin conexión · mostrando datos guardados
      </div>
    }
  `,
  styles: `
    .banner {
      position: fixed;
      left: 50%;
      transform: translateX(-50%);
      top: calc(52px + var(--ion-safe-area-top, 0px));
      pointer-events: none; /* el aviso nunca bloquea botones que estén debajo */
      z-index: 1000;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border-radius: 999px;
      background: #3a2a12;
      color: #ffc46b;
      font-size: 0.8rem;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
    }
  `,
})
export class ConnectionStatusComponent {
  readonly network = inject(NetworkService);
  private exercises = inject(ExerciseService);
  private routines = inject(RoutineService);
  private workouts = inject(WorkoutService);
  private toasts = inject(ToastController);
  private wasOnline = true;

  constructor() {
    addIcons({ cloudOfflineOutline });
    effect(() => {
      const online = this.network.online();
      if (online === this.wasOnline) return;
      this.wasOnline = online;
      void this.onChange(online);
    });
  }

  private async onChange(online: boolean): Promise<void> {
    if (!online) {
      await this.toast('Sin conexión. Se muestran los datos guardados en el teléfono.');
      return;
    }
    const [, routinesOk] = await Promise.all([
      this.exercises.refresh(),
      this.routines.refresh(),
      this.workouts.refresh(),
    ]);
    await this.toast(routinesOk ? 'Conexión restablecida. Datos actualizados del servidor.' : 'Conexión restablecida.');
  }

  private async toast(message: string): Promise<void> {
    const t = await this.toasts.create({ message, duration: 2500, position: 'top' });
    await t.present();
  }
}
