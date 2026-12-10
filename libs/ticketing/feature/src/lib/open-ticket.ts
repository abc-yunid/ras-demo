import { inject, Injectable } from '@angular/core';
import { DrawerService } from '@ras/shared/ui';
import { TicketStore } from '@ras/ticketing/data-access';
import { TicketDrawer } from './ticket-drawer/ticket-drawer';

/** Data the ticket drawer receives through DIALOG_DATA. */
export interface TicketDrawerData {
  id: string;
}

/** Opens the shared ticket drawer and keeps `store.openId` in step with it. */
@Injectable({ providedIn: 'root' })
export class TicketDrawerOpener {
  private readonly store = inject(TicketStore);
  private readonly drawer = inject(DrawerService);

  open(id: string): void {
    this.store.open(id);
    const ref = this.drawer.open<TicketDrawer, TicketDrawerData>(TicketDrawer, {
      data: { id },
      ariaLabelledBy: 'drawer-title',
      restoreFocus: `tr[data-ticket-id="${id}"]`,
    });
    // A drawer replaced by a newer open() must not clear the newer ticket.
    ref.closed.subscribe(() => {
      if (this.store.openId() === id) this.store.close();
    });
  }
}
