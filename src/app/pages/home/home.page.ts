import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, flame, timeOutline, trophy } from 'ionicons/icons';
import { RoutineService } from '../../core/services/routine.service';

@Component({
  selector: 'app-home',
  imports: [IonContent, IonButton, IonIcon, RouterLink, DatePipe],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  private routineService = inject(RoutineService);

  user = this.routineService.getUser();
  todayRoutine = this.routineService.getTodayRoutine();
  sessions = this.routineService.getSessions();
  routines = this.routineService.getRoutines();
  totalMinutes = this.sessions.reduce((sum, s) => sum + s.durationMin, 0);

  constructor() {
    addIcons({ barbell, flame, timeOutline, trophy });
  }

  routineName(id: number): string {
    return this.routineService.getRoutineById(id)?.name ?? 'Rutina';
  }
}
