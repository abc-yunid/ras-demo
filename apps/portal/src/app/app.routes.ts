import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    title: 'RAS Portal',
    loadComponent: () => import('./home/home').then((m) => m.Home),
  },
  { path: '**', redirectTo: '' },
];
