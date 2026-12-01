import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonFooter,
  IonHeader,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { ExerciseService } from '../../core/services/exercise.service';
import { RoutineService } from '../../core/services/routine.service';
import { WorkoutService } from '../../core/services/workout.service';

/** Entrenamiento en curso: cronómetro, series por marcar y registro al terminar. */
@Component({
  selector: 'app-workout',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton, IonCheckbox],
  templateUrl: './workout.page.html',
  styleUrl: './workout.page.scss',
})
export class WorkoutPage implements OnDestroy {
  private routineService = inject(RoutineService);
  private exerciseService = inject(ExerciseService);
  private workoutService = inject(WorkoutService);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private navController = inject(NavController);

  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  readonly routine = this.routineService.getById(this.id);

  private readonly startedAt = Date.now();
  private readonly timer = setInterval(() => this.elapsedSec.set(this.secondsSinceStart()), 1000);
  readonly elapsedSec = signal(0);
  readonly elapsedText = computed(() => {
    const s = this.elapsedSec();
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  });

  /** Series marcadas, con clave "índiceEjercicio-númeroSerie". */
  readonly done = signal(new Set<string>());
  readonly totalSets = this.routine?.exercises.reduce((sum, e) => sum + e.sets, 0) ?? 0;
  readonly progress = computed(() => (this.totalSets ? this.done().size / this.totalSets : 0));

  exerciseName(id: number): string {
    return this.exerciseService.getById(id)?.name ?? 'Ejercicio';
  }

  range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i + 1);
  }

  isDone(exerciseIndex: number, set: number): boolean {
    return this.done().has(`${exerciseIndex}-${set}`);
  }

  toggle(exerciseIndex: number, set: number): void {
    const key = `${exerciseIndex}-${set}`;
    this.done.update((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  async finish(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Terminar entrenamiento',
      message: `Completaste ${this.done().size} de ${this.totalSets} series en ${this.elapsedText()}.`,
      buttons: [
        { text: 'Seguir', role: 'cancel' },
        { text: 'Guardar', handler: () => this.save() },
      ],
    });
    await alert.present();
  }

  private async save(): Promise<void> {
    try {
      await this.workoutService.add(this.id, Math.round(this.secondsSinceStart() / 60));
      const toast = await this.toastController.create({
        message: 'Entrenamiento guardado.',
        duration: 2000,
        position: 'top',
      });
      await toast.present();
      this.navController.navigateRoot('/tabs/home');
    } catch {
      const toast = await this.toastController.create({
        message: 'No se pudo guardar el entrenamiento. Intenta de nuevo.',
        duration: 2500,
        position: 'top',
        color: 'danger',
      });
      await toast.present();
    }
  }

  private secondsSinceStart(): number {
    return Math.floor((Date.now() - this.startedAt) / 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
