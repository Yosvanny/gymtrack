import { DatePipe } from '@angular/common';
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
  IonSpinner,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cloudDoneOutline, cloudOfflineOutline } from 'ionicons/icons';
import { RoutineService } from '../../core/services/routine.service';
import { UiFeedbackService } from '../../core/ui-feedback.service';
import { RoutineCardComponent } from '../../shared/components/routine-card.component';

@Component({
  selector: 'app-routines',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
    IonRefresher, IonRefresherContent, IonSpinner, RouterLink, DatePipe, RoutineCardComponent,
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

      <div class="status" [class.error]="service.lastError()">
        @if (service.loading()) {
          <ion-spinner name="dots" /> Consultando el servidor…
        } @else if (service.lastError(); as error) {
          <ion-icon name="cloud-offline-outline" /> {{ error }} Mostrando datos guardados.
        } @else if (service.lastSync(); as date) {
          <ion-icon name="cloud-done-outline" /> Actualizado del servidor · {{ date | date: 'HH:mm:ss' }}
        }
      </div>

      @if (routines().length > 0) {
        <p class="muted intro">{{ routines().length }} rutinas disponibles</p>
        <div class="list">
          @for (routine of routines(); track routine.id) {
            <app-routine-card [routine]="routine" [routerLink]="['/tabs/routines', routine.id]" />
          }
        </div>
      } @else if (!service.loading()) {
        <div class="empty">
          <p>Todavía no tienes rutinas.</p>
          <ion-button routerLink="/tabs/routines/new">Crear mi primera rutina</ion-button>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .status {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0 4px 10px;
      font-size: 0.78rem;
      color: var(--ion-color-primary);
      ion-spinner { width: 18px; height: 18px; }
    }
    .status.error { color: #ffc46b; }
    .intro { margin: 0 4px 14px; }
    .list { display: flex; flex-direction: column; gap: 10px; }
    app-routine-card { cursor: pointer; }
    .empty { text-align: center; margin-top: 30%; color: var(--gt-muted); }
  `,
})
export class RoutinesPage {
  readonly service = inject(RoutineService);
  private ui = inject(UiFeedbackService);
  routines = this.service.routines;

  constructor() {
    addIcons({ add, cloudDoneOutline, cloudOfflineOutline });
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    const ok = await this.service.refresh();
    await event.target.complete();
    if (!ok) await this.ui.toast(`No se pudo actualizar: ${this.service.lastError()}`, 'warning');
  }
}
