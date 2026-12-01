import { ErrorHandler, Injectable, Injector, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

/**
 * Último recurso para errores que nadie atrapó: los registra en consola
 * y muestra un mensaje al usuario en lugar de dejar la app sin respuesta.
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private injector = inject(Injector);
  private lastShown = 0;

  handleError(error: unknown): void {
    console.error('Error no controlado:', error);

    // Evita llenar la pantalla de avisos si el mismo error se repite.
    if (Date.now() - this.lastShown < 4000) return;
    this.lastShown = Date.now();

    const toasts = this.injector.get(ToastController);
    void toasts
      .create({
        message: 'Ocurrió un error inesperado. Si se repite, cierra y vuelve a abrir la app.',
        duration: 3500,
        position: 'top',
        color: 'danger',
      })
      .then((t) => t.present());
  }
}
