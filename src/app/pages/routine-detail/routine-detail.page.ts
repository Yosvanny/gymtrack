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
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, pencil, play, trashOutline } from 'ionicons/icons';
import { Exercise } from '../../core/models';
import { ExerciseService } from '../../core/services/exercise.service';
import { RoutineService } from '../../core/services/routine.service';
import { UiFeedbackService } from '../../core/ui-feedback.service';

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
  private navController = inject(NavController);
  private ui = inject(UiFeedbackService);

  id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  // computed: si la rutina se edita, el detalle se actualiza solo.
  routine = computed(() => this.routineService.routines().find((r) => r.id === this.id));
  totalSets = computed(() => this.routine()?.exercises.reduce((sum, e) => sum + e.sets, 0) ?? 0);

  constructor() {
    addIcons({ play, createOutline, trashOutline, pencil });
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

  // DELETE /api/routines/:id
  private async delete(): Promise<void> {
    const done = await this.ui.run(
      'Eliminando rutina…',
      () => this.routineService.delete(this.id).then(() => true),
      'Rutina eliminada.',
    );
    if (done) this.navController.navigateBack('/tabs/routines');
  }

  // PATCH /api/routines/:id: cambia solo el nombre
  async rename(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Cambiar nombre',
      inputs: [{ name: 'name', type: 'text', value: this.routine()?.name, attributes: { maxlength: 40 } }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (values: { name: string }) => {
            void this.ui.run('Guardando nombre…', () => this.routineService.rename(this.id, values.name), 'Nombre actualizado.');
          },
        },
      ],
    });
    await alert.present();
  }

  startWorkout(): void {
    this.navController.navigateForward(['/tabs/routines', this.id, 'workout']);
  }

}
