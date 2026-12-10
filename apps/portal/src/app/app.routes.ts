import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadChildren: () =>
      import('@ras/ticketing/feature').then((m) => m.ticketingRoutes),
  },
];
