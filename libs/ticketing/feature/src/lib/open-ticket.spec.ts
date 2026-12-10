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
      restoreFocus: false,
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

  it('a same-ticket re-open keeps the ticket open when the old drawer closes', () => {
    const { opener, store, closes } = setup();
    opener.open('RA-10479');
    opener.open('RA-10479');
    closes[0].next(undefined);
    expect(store.openId()).toBe('RA-10479');
  });

  // DrawerService.open() closes the previous drawer synchronously, inside open().
  it.each(['RA-10479', 'RA-10482'])(
    'a drawer closed inside the next open() (%s) leaves that ticket open and focus alone',
    (next) => {
      const { opener, store, open, closes } = setup();
      open.mockImplementation(() => {
        closes.at(-1)?.next(undefined);
        const closed = new Subject<unknown>();
        closes.push(closed);
        return { closed } as unknown as DialogRef<unknown, never>;
      });
      document.body.innerHTML = `<main id="main" tabindex="-1"></main>
        <button id="inside">in the newer drawer</button>`;
      (document.getElementById('inside') as HTMLElement).focus();
      opener.open('RA-10479');
      opener.open(next);
      expect(store.openId()).toBe(next);
      expect(document.activeElement?.id).toBe('inside');
      document.body.innerHTML = '';
    },
  );

  describe('focus on close', () => {
    afterEach(() => (document.body.innerHTML = ''));

    it('returns to the ticket row when it is still listed', () => {
      document.body.innerHTML = `<main id="main" tabindex="-1"></main>
        <table><tr data-ticket-id="RA-10479" tabindex="0"><td>x</td></tr></table>`;
      const { opener, closes } = setup();
      opener.open('RA-10479');
      closes[0].next(undefined);
      expect(document.activeElement?.getAttribute('data-ticket-id')).toBe(
        'RA-10479',
      );
    });

    it('falls back to main when the row has left the table', () => {
      document.body.innerHTML = `<main id="main" tabindex="-1"></main>`;
      const { opener, closes } = setup();
      opener.open('RA-10479');
      closes[0].next(undefined);
      expect(document.activeElement?.id).toBe('main');
    });

    it('a replaced drawer closing moves no focus', () => {
      document.body.innerHTML = `<main id="main" tabindex="-1"></main>
        <button id="inside">in the newer drawer</button>`;
      const { opener, closes } = setup();
      opener.open('RA-10479');
      opener.open('RA-10482');
      (document.getElementById('inside') as HTMLElement).focus();
      closes[0].next(undefined);
      expect(document.activeElement?.id).toBe('inside');
    });
  });
});
