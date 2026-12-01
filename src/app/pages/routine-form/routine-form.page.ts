import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircleOutline, closeCircle } from 'ionicons/icons';
import { LEVELS, MUSCLE_GROUPS, RoutineData, RoutineExercise } from '../../core/models';
import { ExerciseService } from '../../core/services/exercise.service';
import { RoutineService } from '../../core/services/routine.service';
import { SyncService } from '../../core/sync/sync.service';
import { PENDING_MESSAGE, UiFeedbackService } from '../../core/ui-feedback.service';

/** Una sola página para crear (/routines/new) y editar (/routines/:id/edit) rutinas. */
@Component({
  selector: 'app-routine-form',
  imports: [
    ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonIcon,
    IonContent, IonFooter, IonInput, IonTextarea, IonSelect, IonSelectOption,
  ],
  templateUrl: './routine-form.page.html',
  styleUrl: './routine-form.page.scss',
})
export class RoutineFormPage {
  private fb = inject(FormBuilder);
  private routineService = inject(RoutineService);
  private toastController = inject(ToastController);
  private ui = inject(UiFeedbackService);
  private sync = inject(SyncService);
  private navController = inject(NavController);

  readonly muscleGroups = MUSCLE_GROUPS;
  readonly levels = LEVELS;
  readonly exercises = inject(ExerciseService).exercises;

  /** null = crear; número = editar esa rutina. */
  readonly editId: number | null;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(40)]],
    description: [''],
    muscleGroup: [MUSCLE_GROUPS[0], Validators.required],
    level: [LEVELS[0], Validators.required],
    durationMin: [45, [Validators.required, Validators.min(5), Validators.max(240)]],
    exercises: this.fb.array([this.exerciseGroup()]),
  });

  constructor() {
    addIcons({ addCircleOutline, closeCircle });
    const id = inject(ActivatedRoute).snapshot.paramMap.get('id');
    this.editId = id ? Number(id) : null;

    if (this.editId !== null) {
      const routine = this.routineService.getById(this.editId);
      if (routine) {
        this.exerciseRows.clear();
        routine.exercises.forEach((e) => this.exerciseRows.push(this.exerciseGroup(e)));
        this.form.patchValue(routine);
      }
    }
  }

  get exerciseRows(): FormArray {
    return this.form.controls.exercises;
  }

  addExercise(): void {
    this.exerciseRows.push(this.exerciseGroup());
  }

  removeExercise(index: number): void {
    this.exerciseRows.removeAt(index);
  }

  async save(): Promise<void> {
    if (this.form.invalid || this.exerciseRows.length === 0) {
      this.form.markAllAsTouched();
      await this.showToast('Revisa los campos marcados.');
      return;
    }

    const value = this.form.getRawValue();
    const data: RoutineData = {
      name: value.name.trim(),
      description: value.description.trim(),
      muscleGroup: value.muscleGroup,
      level: value.level,
      durationMin: Number(value.durationMin),
      // ion-input devuelve texto; se convierte a número antes de guardar.
      exercises: value.exercises.map((e) => ({
        exerciseId: Number(e.exerciseId),
        sets: Number(e.sets),
        repetitions: Number(e.repetitions),
        weight: Number(e.weight),
        restSec: Number(e.restSec),
      })),
    };

    const id = this.editId;
    const result = await this.ui.run('Guardando rutina…', () =>
      this.sync.save(() => (id === null ? this.routineService.create(data) : this.routineService.update(id, data))),
    );
    if (!result) return;
    await this.ui.toast(
      result.synced ? (id === null ? 'Rutina creada.' : 'Cambios guardados.') : PENDING_MESSAGE,
      result.synced ? undefined : 'warning',
    );
    // Si ya se sincronizó, getById devuelve la rutina con el id que asignó el servidor.
    const saved = this.routineService.getById(result.value.id);
    this.navController.navigateBack(['/tabs/routines', saved?.id ?? result.value.id]);
  }

  private exerciseGroup(e?: RoutineExercise) {
    return this.fb.nonNullable.group({
      exerciseId: [e?.exerciseId ?? this.exercises()[0].id, Validators.required],
      sets: [e?.sets ?? 3, [Validators.required, Validators.min(1)]],
      repetitions: [e?.repetitions ?? 10, [Validators.required, Validators.min(1)]],
      weight: [e?.weight ?? 0, [Validators.required, Validators.min(0)]],
      restSec: [e?.restSec ?? 60, [Validators.required, Validators.min(0)]],
    });
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2000, position: 'top' });
    await toast.present();
  }
}
