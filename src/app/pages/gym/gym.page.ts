import { DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  batteryHalf,
  checkmarkCircle,
  closeCircle,
  locate,
  location,
  mapOutline,
  navigate,
  pause,
  phonePortraitOutline,
  play,
  refresh,
  trashOutline,
  warning,
} from 'ionicons/icons';
import { GymApiService } from '../../core/api/gym-api.service';
import { ContextService } from '../../core/context/context.service';
import { formatDistance } from '../../core/context/geo';
import { RULES } from '../../core/context/rules';
import { Checkin } from '../../core/models';
import { MotionService } from '../../core/sensors/motion.service';
import { BatteryService } from '../../core/services/battery.service';
import { GYM_RADIUS_M, LocationService } from '../../core/services/location.service';
import { NetworkService } from '../../core/services/network.service';
import { UiFeedbackService } from '../../core/ui-feedback.service';

@Component({
  selector: 'app-gym',
  imports: [
    DatePipe, DecimalPipe, PercentPipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonSegment, IonSegmentButton, IonLabel, IonSpinner,
  ],
  templateUrl: './gym.page.html',
  styleUrl: './gym.page.scss',
})
export class GymPage {
  readonly location = inject(LocationService);
  readonly motion = inject(MotionService);
  readonly battery = inject(BatteryService);
  readonly network = inject(NetworkService);
  readonly context = inject(ContextService);
  private api = inject(GymApiService);
  private alerts = inject(AlertController);
  private ui = inject(UiFeedbackService);

  readonly view = signal<'location' | 'sensor' | 'context'>('location');
  readonly rules = RULES;
  readonly radius = GYM_RADIUS_M;
  readonly checkins = signal<Checkin[] | null>(null);

  readonly distanceText = computed(() => {
    const d = this.location.distance();
    return d === null ? null : formatDistance(d);
  });

  readonly mapsUrl = computed(() => {
    const p = this.location.position();
    return p ? `https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}` : null;
  });

  /** Puntos de la gráfica del acelerómetro (0 a 30 m/s² → alto de 60 px). */
  readonly sparkline = computed(() =>
    this.motion
      .history()
      .map((m, i) => `${(i * 300) / 59},${60 - (Math.min(m, 30) / 30) * 60}`)
      .join(' '),
  );

  readonly motionText: Record<string, string> = {
    off: 'Apagado',
    waiting: 'Esperando datos…',
    on: 'Leyendo',
    unavailable: 'Este dispositivo no tiene acelerómetro (o el navegador no lo comparte).',
    denied: 'Permiso de movimiento rechazado.',
    paused: 'Pausado por la regla de ahorro de batería (R3).',
  };

  constructor() {
    addIcons({ locate, location, navigate, mapOutline, refresh, trashOutline, warning, play, pause, phonePortraitOutline, batteryHalf, checkmarkCircle, closeCircle });
  }

  ionViewWillEnter(): void {
    void this.loadCheckins();
  }

  ionViewDidLeave(): void {
    // El sensor solo se usa con la pestaña abierta para no gastar batería.
    if (this.motion.status() !== 'paused') void this.motion.stop();
  }

  async locate(): Promise<void> {
    const ok = await this.location.locate();
    if (!ok) await this.ui.toast(this.location.error() ?? 'No se pudo obtener la ubicación.', 'warning');
  }

  async saveGym(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Guardar mi gimnasio',
      message: `Tu ubicación actual será tu gimnasio (radio de ${this.radius} m).`,
      inputs: [{ name: 'name', type: 'text', placeholder: 'Nombre', value: this.location.gym()?.name ?? 'Mi gimnasio' }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Guardar', role: 'confirm' },
      ],
    });
    await alert.present();
    const { role, data } = await alert.onDidDismiss();
    if (role !== 'confirm') return;
    try {
      await this.location.saveGym(data?.values?.name ?? '');
      await this.ui.toast('Gimnasio guardado.');
    } catch (error) {
      await this.ui.toast((error as Error).message, 'danger');
    }
  }

  async clearGym(): Promise<void> {
    await this.location.clearGym();
    await this.ui.toast('Gimnasio eliminado.');
  }

  async toggleMotion(): Promise<void> {
    if (['on', 'waiting'].includes(this.motion.status())) await this.motion.stop();
    else await this.motion.start();
  }

  /** Regla R1: solo se llama si el botón está habilitado (en el gimnasio y con conexión). */
  async checkIn(): Promise<void> {
    const pos = this.location.position();
    const distance = this.location.distance();
    if (!this.context.decisions().checkIn || !pos || distance === null) return;
    await this.ui.run(
      'Registrando asistencia…',
      () => this.api.createCheckin({ latitude: pos.latitude, longitude: pos.longitude, distanceM: Math.round(distance) }),
      'Asistencia registrada en el servidor.',
    );
    await this.loadCheckins();
  }

  private async loadCheckins(): Promise<void> {
    try {
      this.checkins.set(await this.api.getCheckins());
    } catch {
      this.checkins.set(null); // sin conexión o servidor apagado
    }
  }
}
