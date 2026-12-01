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
        path: 'routines/:id',
        loadComponent: () =>
          import('./pages/routine-detail/routine-detail.page').then((m) => m.RoutineDetailPage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'tabs/home' },
];
