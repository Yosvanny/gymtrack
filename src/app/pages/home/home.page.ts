import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonSpinner, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbell, batteryDead, cloudDoneOutline, cloudOfflineOutline, flame, location, refresh, timeOutline, trophy } from 'ionicons/icons';
import { ContextService } from '../../core/context/context.service';
import { LocationService } from '../../core/services/location.service';
import { ExerciseService } from '../../core/services/exercise.service';
import { NetworkService } from '../../core/services/network.service';
import { RoutineService } from '../../core/services/routine.service';
import { WorkoutService } from '../../core/services/workout.service';
import { IntroVideoComponent } from '../../shared/components/intro-video.component';
import { SyncStatusComponent } from '../../shared/components/sync-status.component';

@Component({
  selector: 'app-home',
  imports: [IonContent, IonButton, IonIcon, IonSpinner, RouterLink, DatePipe, IntroVideoComponent, SyncStatusComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  private routineService = inject(RoutineService);
  private workoutService = inject(WorkoutService);
  private toastController = inject(ToastController);
  readonly catalog = inject(ExerciseService);
  readonly network = inject(NetworkService);
  readonly context = inject(ContextService);
  readonly location = inject(LocationService);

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
    addIcons({ barbell, batteryDead, location, flame, timeOutline, trophy, cloudDoneOutline, cloudOfflineOutline, refresh });
  }

  async updateCatalog(): Promise<void> {
    const updated = await this.catalog.refresh();
    const toast = await this.toastController.create({
      message: updated
        ? `Catálogo actualizado: ${this.catalog.exercises().length} ejercicios.`
        : `No se pudo actualizar: ${this.catalog.lastError()} Se usa la versión guardada.`,
      duration: 3000,
      position: 'top',
      color: updated ? undefined : 'warning',
    });
    await toast.present();
  }

  routineName(id: number): string {
    return this.routineService.getById(id)?.name ?? 'Rutina eliminada';
  }
}
