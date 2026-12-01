import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudDoneOutline, cloudOfflineOutline, cloudUploadOutline, warningOutline } from 'ionicons/icons';
import { SyncService } from '../../core/sync/sync.service';

/** Indicador del estado de conexión y sincronización. Al tocarlo, sincroniza. */
@Component({
  selector: 'app-sync-status',
  imports: [IonIcon, IonSpinner, DatePipe],
  template: `
    <button class="chip" [class]="sync.status()" (click)="sync.sync()" type="button">
      @switch (sync.status()) {
        @case ('syncing') {
          <ion-spinner name="crescent" /> Sincronizando…
        }
        @case ('offline') {
          <ion-icon name="cloud-offline-outline" /> Sin conexión
          @if (sync.pending() > 0) { · {{ sync.pending() }} {{ sync.pending() === 1 ? 'cambio pendiente' : 'cambios pendientes' }} }
        }
        @case ('server-unavailable') {
          <ion-icon name="warning-outline" /> Servidor no disponible
          @if (sync.pending() > 0) { · {{ sync.pending() }} pendientes } · Tocar para reintentar
        }
        @default {
          @if (sync.pending() > 0) {
            <ion-icon name="cloud-upload-outline" /> En línea · {{ sync.pending() }} por enviar
          } @else {
            <ion-icon name="cloud-done-outline" /> En línea · sincronizado
            @if (sync.lastSync(); as date) { {{ date | date: 'HH:mm' }} }
          }
        }
      }
    </button>
  `,
  styles: `
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 0;
      border-radius: 999px;
      font: inherit;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      background: rgba(var(--ion-color-primary-rgb), 0.12);
      color: var(--ion-color-primary);
    }
    .chip.offline,
    .chip.server-unavailable { background: #3a2a12; color: #ffc46b; }
    .chip.syncing { background: var(--gt-surface-2); color: var(--ion-text-color); }
    ion-icon { font-size: 1rem; }
    ion-spinner { width: 14px; height: 14px; }
  `,
})
export class SyncStatusComponent {
  readonly sync = inject(SyncService);

  constructor() {
    addIcons({ cloudDoneOutline, cloudOfflineOutline, cloudUploadOutline, warningOutline });
  }
}
