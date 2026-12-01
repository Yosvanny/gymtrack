import { Injectable, inject } from '@angular/core';
import { LoadingController, ToastController } from '@ionic/angular';

/** Mensaje cuando un cambio se guardó en el teléfono pero todavía no llega al servidor. */
export const PENDING_MESSAGE = 'Guardado en el teléfono. Se enviará al servidor cuando haya conexión.';

/**
 * Muestra un "Cargando..." mientras se hace una petición y un mensaje con el resultado.
 * Si la petición falla, muestra el mensaje del error y devuelve undefined.
 */
@Injectable({ providedIn: 'root' })
export class UiFeedbackService {
  private loadingController = inject(LoadingController);
  private toastController = inject(ToastController);

  async run<T>(loadingMessage: string, task: () => Promise<T>, successMessage?: string): Promise<T | undefined> {
    const loading = await this.loadingController.create({ message: loadingMessage, spinner: 'crescent' });
    await loading.present();
    try {
      const result = await task();
      if (successMessage) await this.toast(successMessage);
      return result;
    } catch (error) {
      await this.toast((error as Error).message, 'danger');
      return undefined;
    } finally {
      await loading.dismiss();
    }
  }

  async toast(message: string, color?: 'danger' | 'warning'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2500, position: 'top', color });
    await toast.present();
  }
}
