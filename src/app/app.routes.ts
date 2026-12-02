import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'tabs/home', pathMatch: 'full' },
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'routines',
        loadComponent: () => import('./pages/routines/routines.page').then((m) => m.RoutinesPage),
      },
      {
        path: 'routines/new',
        loadComponent: () =>
          import('./pages/routine-form/routine-form.page').then((m) => m.RoutineFormPage),
      },
      {
        path: 'routines/:id/edit',
        loadComponent: () =>
          import('./pages/routine-form/routine-form.page').then((m) => m.RoutineFormPage),
      },
      {
        path: 'routines/:id/workout',
        loadComponent: () => import('./pages/workout/workout.page').then((m) => m.WorkoutPage),
      },
      {
        path: 'routines/:id',
        loadComponent: () =>
          import('./pages/routine-detail/routine-detail.page').then((m) => m.RoutineDetailPage),
      },
      {
        path: 'gym',
        loadComponent: () => import('./pages/gym/gym.page').then((m) => m.GymPage),
      },
      {
        path: 'progress',
        loadComponent: () => import('./pages/progress/progress.page').then((m) => m.ProgressPage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'tabs/home' },
];
