import { DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';
import { DrawerService } from '@ras/shared/ui';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { Subject } from 'rxjs';
import { TicketDrawerOpener } from './open-ticket';
import { TicketDrawer } from './ticket-drawer/ticket-drawer';

describe('TicketDrawerOpener', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: TICKETING_CLOCK,
          useValue: () => Date.UTC(2026, 11, 10, 12),
        },
      ],
    });
    const closes: Subject<unknown>[] = [];
    const open = vi
      .spyOn(TestBed.inject(DrawerService), 'open')
      .mockImplementation(() => {
        const closed = new Subject<unknown>();
        closes.push(closed);
        return { closed } as unknown as DialogRef<unknown, never>;
      });
    return {
      opener: TestBed.inject(TicketDrawerOpener),
      store: TestBed.inject(TicketStore),
      open,
      closes,
    };
  }

  it('opens the drawer on the ticket and marks it open', () => {
    const { opener, store, open } = setup();
    opener.open('RA-10479');
    expect(store.openId()).toBe('RA-10479');
    expect(open).toHaveBeenCalledWith(TicketDrawer, {
      data: { id: 'RA-10479' },
      ariaLabelledBy: 'drawer-title',
      restoreFocus: 'tr[data-ticket-id="RA-10479"]',
    });
  });

  it('clears the open ticket when that drawer closes', () => {
    const { opener, store, closes } = setup();
    opener.open('RA-10479');
    closes[0].next(undefined);
    expect(store.openId()).toBeNull();
  });

  it('a replaced drawer closing late leaves the newer ticket open', () => {
    const { opener, store, closes } = setup();
    opener.open('RA-10479');
    opener.open('RA-10482');
    closes[0].next(undefined);
    expect(store.openId()).toBe('RA-10482');
  });
});
