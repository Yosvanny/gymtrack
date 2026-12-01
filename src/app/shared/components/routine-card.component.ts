import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronForward, cloudUploadOutline, timeOutline, listOutline } from 'ionicons/icons';
import { Routine } from '../../core/models';

/** Tarjeta reutilizable para mostrar el resumen de una rutina. */
@Component({
  selector: 'app-routine-card',
  imports: [IonIcon],
  template: `
    <div class="card">
      <div class="icon">{{ routine().name.charAt(0) }}</div>
      <div class="info">
        <h3>{{ routine().name }}</h3>
        <span class="chip">{{ routine().muscleGroup }}</span>
        @if (pending()) {
          <span class="chip pending"><ion-icon name="cloud-upload-outline" /> Pendiente</span>
        }
        <div class="meta">
          <span><ion-icon name="list-outline" /> {{ routine().exercises.length }} ejercicios</span>
          <span><ion-icon name="time-outline" /> {{ routine().durationMin }} min</span>
        </div>
      </div>
      <ion-icon class="arrow" name="chevron-forward" />
    </div>
  `,
  styles: `
    .card {
      display: flex;
      align-items: center;
      gap: 14px;
      background: var(--gt-surface);
      border-radius: 18px;
      padding: 14px;
    }
    .icon {
      width: 52px;
      height: 52px;
      flex-shrink: 0;
      border-radius: 14px;
      display: grid;
      place-items: center;
      font-size: 1.4rem;
      font-weight: 800;
      background: rgba(var(--ion-color-primary-rgb), 0.15);
      color: var(--ion-color-primary);
    }
    .info { flex: 1; min-width: 0; }
    h3 { margin: 0 0 6px; font-size: 1rem; font-weight: 700; }
    .meta { display: flex; gap: 14px; margin-top: 8px; font-size: 0.8rem; color: var(--gt-muted); }
    .meta span { display: inline-flex; align-items: center; gap: 4px; }
    .arrow { color: var(--gt-muted); }
    .pending { margin-left: 6px; background: #3a2a12; color: #ffc46b; display: inline-flex; align-items: center; gap: 4px; }
  `,
})
export class RoutineCardComponent {
  routine = input.required<Routine>();
  /** true si tiene cambios que aún no llegan al servidor. */
  pending = input(false);

  constructor() {
    addIcons({ chevronForward, timeOutline, listOutline, cloudUploadOutline });
  }
}
