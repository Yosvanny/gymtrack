import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { play } from 'ionicons/icons';
import { Exercise, Routine } from '../../core/models';
import { RoutineService } from '../../core/services/routine.service';

@Component({
  selector: 'app-routine-detail',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton, IonIcon],
  templateUrl: './routine-detail.page.html',
  styleUrl: './routine-detail.page.scss',
})
export class RoutineDetailPage {
  private routineService = inject(RoutineService);
  private toastController = inject(ToastController);

  routine: Routine | undefined;
  totalSets = 0;

  constructor() {
    addIcons({ play });
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    this.routine = this.routineService.getRoutineById(id);
    this.totalSets = this.routine?.exercises.reduce((sum, e) => sum + e.sets, 0) ?? 0;
  }

  exercise(id: number): Exercise | undefined {
    return this.routineService.getExerciseById(id);
  }

  async startWorkout(): Promise<void> {
    // El registro de entrenamientos se implementa en las secciones 2 y 3.
    const toast = await this.toastController.create({
      message: 'El registro de entrenamientos llega en la siguiente versión.',
      duration: 2000,
      position: 'top',
    });
    await toast.present();
  }
}
