import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { RoutineService } from '../../core/services/routine.service';
import { OutboxService } from '../../core/sync/outbox.service';
import { SyncService } from '../../core/sync/sync.service';
import { UiFeedbackService } from '../../core/ui-feedback.service';
import { RoutineCardComponent } from '../../shared/components/routine-card.component';
import { SyncStatusComponent } from '../../shared/components/sync-status.component';

@Component({
  selector: 'app-routines',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
    IonRefresher, IonRefresherContent, RouterLink, RoutineCardComponent, SyncStatusComponent,
  ],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>Mis rutinas</ion-title>
        <ion-buttons slot="end">
          <ion-button routerLink="/tabs/routines/new" aria-label="Nueva rutina">
            <ion-icon slot="icon-only" name="add" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Deslizar hacia abajo = GET /api/routines -->
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content pullingText="Desliza para actualizar" refreshingText="Consultando el servidor…" />
      </ion-refresher>

      <div class="status"><app-sync-status /></div>

      @if (routines().length > 0) {
        <p class="muted intro">{{ routines().length }} rutinas disponibles</p>
        <div class="list">
          @for (routine of routines(); track routine.id) {
            <app-routine-card [routine]="routine" [pending]="outbox.isRoutinePending(routine.id)" [routerLink]="['/tabs/routines', routine.id]" />
          }
        </div>
      } @else if (!sync.syncing()) {
        <div class="empty">
          <p>Todavía no tienes rutinas.</p>
          <ion-button routerLink="/tabs/routines/new">Crear mi primera rutina</ion-button>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .status { margin: 0 0 12px; }
    .intro { margin: 0 4px 14px; }
    .list { display: flex; flex-direction: column; gap: 10px; }
    app-routine-card { cursor: pointer; }
    .empty { text-align: center; margin-top: 30%; color: var(--gt-muted); }
  `,
})
export class RoutinesPage {
  readonly sync = inject(SyncService);
  readonly outbox = inject(OutboxService);
  private ui = inject(UiFeedbackService);
  routines = inject(RoutineService).routines;

  constructor() {
    addIcons({ add });
  }

  // Deslizar hacia abajo: envía pendientes y descarga del servidor.
  async refresh(event: RefresherCustomEvent): Promise<void> {
    const result = await this.sync.sync();
    await event.target.complete();
    if (!result.ok) await this.ui.toast('No se pudo sincronizar: se muestran los datos guardados.', 'warning');
  }
}
