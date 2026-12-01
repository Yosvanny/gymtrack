import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActionSheetController,
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonModal,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, camera, close, createOutline, images, imagesOutline, trashOutline } from 'ionicons/icons';
import { ProgressPhoto } from '../../core/models';
import { PhotoSource, ProgressPhotoService } from '../../core/services/progress-photo.service';
import { UiFeedbackService } from '../../core/ui-feedback.service';
import { BeforeAfterComponent } from '../../shared/components/before-after.component';

@Component({
  selector: 'app-progress',
  imports: [
    DatePipe, FormsModule, BeforeAfterComponent,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon, IonFab, IonFabButton,
    IonSegment, IonSegmentButton, IonLabel, IonModal, IonSelect, IonSelectOption,
  ],
  templateUrl: './progress.page.html',
  styleUrl: './progress.page.scss',
})
export class ProgressPage {
  private service = inject(ProgressPhotoService);
  private actionSheets = inject(ActionSheetController);
  private alerts = inject(AlertController);
  private ui = inject(UiFeedbackService);

  readonly photos = this.service.photos;
  readonly sources = this.service.sources;
  readonly view = signal<'gallery' | 'compare'>('gallery');
  readonly selected = signal<ProgressPhoto | null>(null);
  /** id de la foto recién agregada, para animarla. */
  readonly justAdded = signal<string | null>(null);

  // Comparador: por defecto la más antigua contra la más reciente.
  readonly beforeId = signal<string | null>(null);
  readonly afterId = signal<string | null>(null);
  readonly before = computed(() => this.pick(this.beforeId(), 'oldest'));
  readonly after = computed(() => this.pick(this.afterId(), 'newest'));

  constructor() {
    addIcons({ add, camera, close, createOutline, images, imagesOutline, trashOutline });
  }

  async addPhoto(): Promise<void> {
    const sheet = await this.actionSheets.create({
      header: 'Agregar foto de progreso',
      buttons: [
        { text: 'Tomar foto', icon: 'camera', data: 'camera' },
        { text: 'Elegir de la galería', icon: 'images', data: 'gallery' },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await sheet.present();
    const { data } = await sheet.onWillDismiss<PhotoSource>();
    if (!data) return;

    const photo = await this.ui.run('Guardando foto…', () => this.service.add(data, ''));
    if (!photo) return;
    this.justAdded.set(photo.id);
    this.view.set('gallery');
    await this.editNote(photo, 'Foto guardada. ¿Quieres agregar una nota?');
  }

  async editNote(photo: ProgressPhoto, header = 'Nota de la foto'): Promise<void> {
    const alert = await this.alerts.create({
      header,
      inputs: [{ name: 'note', type: 'text', value: photo.note, placeholder: 'Ej. 78 kg, semana 4' }],
      buttons: [
        { text: 'Omitir', role: 'cancel' },
        { text: 'Guardar', handler: (v: { note: string }) => void this.saveNote(photo.id, v.note) },
      ],
    });
    await alert.present();
  }

  async confirmDelete(photo: ProgressPhoto): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Eliminar foto',
      message: 'La foto se borrará del teléfono. Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.selected.set(null);
            void this.ui.run('Eliminando…', () => this.service.delete(photo.id), 'Foto eliminada.');
          },
        },
      ],
    });
    await alert.present();
  }

  private async saveNote(id: string, note: string): Promise<void> {
    await this.service.updateNote(id, note);
    const current = this.selected();
    if (current?.id === id) this.selected.set({ ...current, note: note.trim() });
  }

  private pick(id: string | null, fallback: 'oldest' | 'newest'): ProgressPhoto | undefined {
    const list = this.photos(); // de la más reciente a la más antigua
    return list.find((p) => p.id === id) ?? (fallback === 'newest' ? list[0] : list[list.length - 1]);
  }
}
