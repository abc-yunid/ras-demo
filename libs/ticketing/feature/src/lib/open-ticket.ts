import { DOCUMENT, inject, Injectable } from '@angular/core';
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
  private readonly doc = inject(DOCUMENT);
  private current: object | null = null;

  open(id: string): void {
    // Taken before drawer.open(), which closes the previous drawer synchronously.
    const token = {};
    this.current = token;
    this.store.open(id);
    const ref = this.drawer.open<TicketDrawer, TicketDrawerData>(TicketDrawer, {
      data: { id },
      ariaLabelledBy: 'drawer-title',
      restoreFocus: false, // the row may have left the table: see below
    });
    // A drawer replaced by a newer open(), even on the same ticket, must not
    // clear the newer one's state or pull focus out of it.
    ref.closed.subscribe(() => {
      if (this.current !== token) return;
      this.current = null;
      this.store.close();
      // CDK's restoreFocus guard: a control the user moved to during the
      // 200ms slide-out keeps focus.
      const active = this.doc.activeElement;
      if (
        active &&
        active !== this.doc.body &&
        !ref.overlayRef.overlayElement.contains(active)
      )
        return;
      const row = this.doc.querySelector<HTMLElement>(
        `tr[data-ticket-id="${id}"]`,
      );
      (row ?? this.doc.getElementById('main'))?.focus();
    });
  }
}
