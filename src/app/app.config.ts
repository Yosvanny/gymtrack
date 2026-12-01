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
      const routines = inject(RoutineService);
      const workouts = inject(WorkoutService);
      const exercises = inject(ExerciseService);
      await network.init();
      // Primero lo guardado en el teléfono, para que la app abra al instante...
      await Promise.all([routines.loadCache(), workouts.loadCache(), exercises.loadCache()]);
      // ...y después se consulta la API en segundo plano.
      void Promise.all([exercises.refresh(), routines.refresh(), workouts.refresh()]);
    }),
  ],
};
