import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, play, trashOutline } from 'ionicons/icons';
import { Exercise } from '../../core/models';
import { ExerciseService } from '../../core/services/exercise.service';
import { RoutineService } from '../../core/services/routine.service';

@Component({
  selector: 'app-routine-detail',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton, IonIcon, RouterLink],
  templateUrl: './routine-detail.page.html',
  styleUrl: './routine-detail.page.scss',
})
export class RoutineDetailPage {
  private routineService = inject(RoutineService);
  private exerciseService = inject(ExerciseService);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private navController = inject(NavController);

  id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  // computed: si la rutina se edita, el detalle se actualiza solo.
  routine = computed(() => this.routineService.routines().find((r) => r.id === this.id));
  totalSets = computed(() => this.routine()?.exercises.reduce((sum, e) => sum + e.sets, 0) ?? 0);

  constructor() {
    addIcons({ play, createOutline, trashOutline });
  }

  exercise(id: number): Exercise | undefined {
    return this.exerciseService.getById(id);
  }

  async confirmDelete(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar rutina',
      message: `¿Seguro que quieres eliminar "${this.routine()?.name}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.delete() },
      ],
    });
    await alert.present();
  }

  private async delete(): Promise<void> {
    try {
      this.routineService.delete(this.id);
      await this.showToast('Rutina eliminada.');
      this.navController.navigateBack('/tabs/routines');
    } catch (error) {
      await this.showToast((error as Error).message);
    }
  }

  async startWorkout(): Promise<void> {
    // El registro de entrenamientos se implementa junto con la persistencia (sección 3).
    await this.showToast('El registro de entrenamientos llega en la siguiente versión.');
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2000, position: 'top' });
    await toast.present();
  }
}
