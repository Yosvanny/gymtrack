import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, flame, timeOutline, trophy } from 'ionicons/icons';
import { RoutineService } from '../../core/services/routine.service';
import { WorkoutService } from '../../core/services/workout.service';

@Component({
  selector: 'app-home',
  imports: [IonContent, IonButton, IonIcon, RouterLink, DatePipe],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  private routineService = inject(RoutineService);
  private workoutService = inject(WorkoutService);

  user = this.workoutService.getUser();
  routines = this.routineService.routines;
  sessions = this.workoutService.sessions;
  totalMinutes = computed(() => this.sessions().reduce((sum, s) => sum + s.durationMin, 0));

  /** Rutina sugerida: la siguiente en la lista después de la última realizada. */
  todayRoutine = computed(() => {
    const routines = this.routines();
    const last = this.sessions()[0];
    const index = last ? routines.findIndex((r) => r.id === last.routineId) : -1;
    return routines[(index + 1) % routines.length];
  });

  constructor() {
    addIcons({ barbell, flame, timeOutline, trophy });
  }

  routineName(id: number): string {
    return this.routineService.getById(id)?.name ?? 'Rutina eliminada';
  }
}
