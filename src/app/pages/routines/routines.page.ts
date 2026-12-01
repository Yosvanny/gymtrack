import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { RoutineService } from '../../core/services/routine.service';
import { RoutineCardComponent } from '../../shared/components/routine-card.component';

@Component({
  selector: 'app-routines',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, RouterLink, RoutineCardComponent],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>Mis rutinas</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p class="muted intro">{{ routines.length }} rutinas disponibles</p>
      <div class="list">
        @for (routine of routines; track routine.id) {
          <app-routine-card [routine]="routine" [routerLink]="['/tabs/routines', routine.id]" />
        }
      </div>
    </ion-content>
  `,
  styles: `
    .intro { margin: 0 4px 14px; }
    .list { display: flex; flex-direction: column; gap: 10px; }
    app-routine-card { cursor: pointer; }
  `,
})
export class RoutinesPage {
  private routineService = inject(RoutineService);
  routines = this.routineService.getRoutines();
}
