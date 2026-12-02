import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch } from '@angular/common/http';
import localeEs from '@angular/common/locales/es-MX';
import {
  ApplicationConfig,
  ErrorHandler,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { PreloadAllModules, RouteReuseStrategy, provideRouter, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { routes } from './app.routes';
import { GlobalErrorHandler } from './core/global-error-handler';
import { ExerciseService } from './core/services/exercise.service';
import { NetworkService } from './core/services/network.service';
import { RoutineService } from './core/services/routine.service';
import { ProgressPhotoService } from './core/services/progress-photo.service';
import { ContextService } from './core/context/context.service';
import { BatteryService } from './core/services/battery.service';
import { LocationService } from './core/services/location.service';
import { OutboxService } from './core/sync/outbox.service';
import { SyncService } from './core/sync/sync.service';
import { WorkoutService } from './core/services/workout.service';

registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-MX' },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({ mode: 'ios' }),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withFetch()),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    // Carga los datos guardados antes de mostrar la primera pantalla.
    provideAppInitializer(async () => {
      const network = inject(NetworkService);
      const outbox = inject(OutboxService);
      const routines = inject(RoutineService);
      const workouts = inject(WorkoutService);
      const exercises = inject(ExerciseService);
      const sync = inject(SyncService);
      const photos = inject(ProgressPhotoService);
      const location = inject(LocationService);
      const battery = inject(BatteryService);
      inject(ContextService); // activa las reglas de contexto
      await network.init();
      // 1. Persistencia local: la app abre al instante con lo guardado en el teléfono...
      await Promise.all([outbox.load(), routines.loadCache(), workouts.loadCache(), exercises.loadCache()]);
      void photos.load();
      // Contexto: batería y ubicación (sin pedir permiso; solo si ya se había concedido).
      void battery.init();
      void location.init();
      // 2. ...y se sincroniza con el servidor en segundo plano.
      void sync.sync();
    }),
  ],
};
