import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { RoutineService } from '../../core/services/routine.service';
import { RoutineCardComponent } from '../../shared/components/routine-card.component';

@Component({
  selector: 'app-routines',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, RouterLink, RoutineCardComponent],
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
      @if (routines().length > 0) {
        <p class="muted intro">{{ routines().length }} rutinas disponibles</p>
        <div class="list">
          @for (routine of routines(); track routine.id) {
            <app-routine-card [routine]="routine" [routerLink]="['/tabs/routines', routine.id]" />
          }
        </div>
      } @else {
        <div class="empty">
          <p>Todavía no tienes rutinas.</p>
          <ion-button routerLink="/tabs/routines/new">Crear mi primera rutina</ion-button>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .intro { margin: 0 4px 14px; }
    .list { display: flex; flex-direction: column; gap: 10px; }
    app-routine-card { cursor: pointer; }
    .empty { text-align: center; margin-top: 30%; color: var(--gt-muted); }
  `,
})
export class RoutinesPage {
  routines = inject(RoutineService).routines;

  constructor() {
    addIcons({ add });
  }
}
