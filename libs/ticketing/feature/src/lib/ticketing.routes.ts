import { Routes } from '@angular/router';
import { Role, View } from '@ras/ticketing/domain';
import { NewTicketPage } from './new-ticket-page/new-ticket-page';
import { TicketListPage } from './ticket-list-page/ticket-list-page';
import { TicketingPage } from './ticketing-page/ticketing-page';

/** Route data every ticketing view carries; the layout applies it with `store.enter`. */
export interface TicketingRouteData {
  role: Role;
  view: View;
}

const data = (role: Role, view: View): TicketingRouteData => ({ role, view });

export const ticketingRoutes: Routes = [
  {
    path: '',
    component: TicketingPage,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'esco/tickets' },
      {
        path: 'esco/tickets',
        component: TicketListPage,
        title: 'My tickets',
        data: data('esco', 'mine'),
      },
      {
        path: 'esco/needs-reply',
        component: TicketListPage,
        title: 'My tickets',
        data: data('esco', 'action'),
      },
      {
        path: 'esco/new',
        component: NewTicketPage,
        title: 'New ticket',
        data: data('esco', 'new'),
      },
      {
        path: 'company/queue',
        component: TicketListPage,
        title: 'Work queue',
        data: data('company', 'queue'),
      },
      {
        path: 'company/flagged',
        component: TicketListPage,
        title: 'Flagged for prioritization',
        data: data('company', 'flagged'),
      },
      {
        path: 'company/aging',
        component: TicketListPage,
        title: 'Aging view',
        data: data('company', 'aging'),
      },
      { path: '**', redirectTo: 'esco/tickets' },
    ],
  },
];
