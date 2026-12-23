import { DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DrawerService, ToastService } from '@ras/shared/ui';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { Subject } from 'rxjs';
import { ticketingRoutes } from '../ticketing.routes';

const NOW = Date.UTC(2026, 11, 10, 12);

async function setup(url: string) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(ticketingRoutes),
      { provide: TICKETING_CLOCK, useValue: () => NOW },
    ],
  });
  const drawer = TestBed.inject(DrawerService);
  const closed = new Subject<unknown>();
  const open = vi
    .spyOn(drawer, 'open')
    .mockReturnValue({ closed } as unknown as DialogRef<unknown, never>);
  const toasts = TestBed.inject(ToastService);
  const show = vi.spyOn(toasts, 'show');
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  harness.fixture.detectChanges();
  const el = harness.fixture.nativeElement as HTMLElement;
  const render = () => harness.fixture.detectChanges();
  const tile = (label: string) =>
    Array.from(el.querySelectorAll('button[aria-pressed]')).find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;
  const tileCount = (label: string) =>
    tile(label).querySelector('[data-part="count"]')?.textContent?.trim();
  /** Every tile as "count label", in DOM order. */
  const tiles = () =>
    Array.from(el.querySelectorAll('button > [data-part="count"]')).map(
      (c) =>
        `${c.textContent?.trim()} ${c.nextElementSibling?.textContent?.trim()}`,
    );
  const button = (label: string) =>
    Array.from(el.querySelectorAll('button, a')).find(
      (b) => b.textContent?.trim() === label,
    ) as HTMLElement;
  const rowIds = () =>
    Array.from(el.querySelectorAll('tr[data-ticket-id]')).map((r) =>
      r.getAttribute('data-ticket-id'),
    );
  const row = (id: string) =>
    el.querySelector(`tr[data-ticket-id="${id}"]`) as HTMLTableRowElement;
  return {
    harness,
    el,
    render,
    tile,
    tileCount,
    tiles,
    button,
    rowIds,
    row,
    open,
    closed,
    show,
    store: TestBed.inject(TicketStore),
  };
}

const tileGrid = (el: HTMLElement) =>
  el.querySelector('button[aria-pressed] > [data-part="count"]')?.parentElement
    ?.parentElement;

describe('TicketListPage', () => {
  describe('ESCO', () => {
    it('shows the heading, actions and the five tiles in order with counts', async () => {
      const { el, tiles, button } = await setup('/esco/tickets');
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('My tickets');
      expect(el.textContent).toContain(
        'Disputes and inquiries for Harbor Light Energy. Status updates appear here and by email.',
      );
      expect(tiles()).toEqual([
        '3 Open tickets',
        '1 Escalated',
        '1 Needs my reply',
        '1 Resolved',
        '1 High or urgent open',
      ]);
      expect(button('+ New ticket').getAttribute('href')).toBe('/esco/new');
      expect(button('Simulate a Company reply')).toBeDefined();
    });

    it('the Needs my reply tile toggles the filter with aria-pressed', async () => {
      const { tile, render, rowIds } = await setup('/esco/tickets');
      expect(tile('Open tickets').getAttribute('aria-pressed')).toBe('true');
      tile('Needs my reply').click();
      render();
      expect(tile('Needs my reply').getAttribute('aria-pressed')).toBe('true');
      expect(rowIds()).toEqual(['RA-10482']);
      tile('Needs my reply').click();
      render();
      expect(rowIds().length).toBe(4);
    });

    it('the Escalated tile filters to RA-10482 and toggles back', async () => {
      const { el, tile, render, rowIds } = await setup('/esco/tickets');
      tile('Escalated').click();
      render();
      expect(tile('Escalated').getAttribute('aria-pressed')).toBe('true');
      expect(rowIds()).toEqual(['RA-10482']);
      expect(
        el.querySelector(
          '[role="group"][aria-label="Filter"] [aria-pressed="true"]',
        ),
      ).toBeNull();
      tile('Escalated').click();
      render();
      expect(tile('Escalated').getAttribute('aria-pressed')).toBe('false');
      expect(rowIds().length).toBe(4);
    });

    it('the tiles follow the operating company', async () => {
      const { tiles, render, store } = await setup('/esco/tickets');
      store.setOpco('O&R');
      render();
      expect(tiles().map((t) => t.split(' ')[0])).toEqual([
        '1',
        '0',
        '0',
        '0',
        '0',
      ]);
    });

    it('the Escalated tile counts an acknowledged escalation, not a de-escalated one', async () => {
      const { tileCount, render, store } = await setup('/esco/tickets');
      store.acknowledgeEscalation('RA-10482');
      render();
      expect(tileCount('Escalated')).toBe('1');
      store.deescalate('RA-10482', 'fix scheduled');
      render();
      expect(tileCount('Escalated')).toBe('0');
    });

    it('a reply drops Needs my reply and leaves Escalated', async () => {
      const { tileCount, render, store } = await setup('/esco/tickets');
      store.send('RA-10482', {
        text: 'Rate code is RC-12.',
        mode: 'reply',
        alsoEmail: true,
        markAwaiting: false,
      });
      render();
      expect(tileCount('Needs my reply')).toBe('0');
      expect(tileCount('Escalated')).toBe('1');
    });

    it.each([
      ['Urgent', '2'],
      ['High', '1'],
    ] as const)(
      'a new %s ticket makes Needs my reply read %s, on the tile and in the list',
      async (prio, count) => {
        const { tile, tileCount, render, rowIds, row, store } =
          await setup('/esco/tickets');
        const { id } = store.submitNew({
          type: 'Dispute',
          cat: 'Billing dispute',
          opco: 'CECONY',
          acct: '',
          prio,
          subject: 'Bill shows the wrong supply rate',
          desc: 'The March bill uses last year’s rate.',
          email: true,
        });
        render();
        expect(tileCount('Needs my reply')).toBe(count);
        expect(store.navCounts().action).toBe(Number(count));
        expect(row(id).textContent).not.toContain('Action required');
        expect(row(id).className).not.toContain('shadow-');
        expect(row('RA-10482').textContent).toContain('Action required');
        expect(row('RA-10482').className).toContain('shadow-');
        tile('Needs my reply').click();
        render();
        expect(rowIds().includes(id)).toBe(prio === 'Urgent');
      },
    );

    it('chips filter rows inside a labelled group', async () => {
      const { el, render, rowIds } = await setup('/esco/tickets');
      const group = el.querySelector('[role="group"][aria-label="Filter"]');
      const chips = Array.from(group?.querySelectorAll('button') ?? []);
      expect(chips.map((c) => c.textContent?.trim())).toEqual([
        'All',
        'Needs my reply',
        'Resolved',
      ]);
      chips[2].click();
      render();
      expect(rowIds()).toEqual(['RA-10471']);
      expect(chips[2].getAttribute('aria-pressed')).toBe('true');
    });

    it('search filters as you type and keeps the same input focused', async () => {
      const { el, render, rowIds } = await setup('/esco/tickets');
      const search = el.querySelector(
        'input[type="search"]',
      ) as HTMLInputElement;
      expect(search.getAttribute('aria-label')).toBe('Search tickets');
      expect(search.placeholder).toBe(
        'Search by ticket, subject, ESCO or category',
      );
      search.focus();
      search.value = 'RA-10479';
      search.dispatchEvent(new Event('input'));
      render();
      expect(rowIds()).toEqual(['RA-10479']);
      expect(document.activeElement).toBe(search);
      expect(el.querySelector('input[type="search"]')).toBe(search);
    });

    it('Simulate a Company reply shows the attention toast and updates counts', async () => {
      const { button, render, show, tileCount } = await setup('/esco/tickets');
      button('Simulate a Company reply').click();
      render();
      expect(show).toHaveBeenCalledWith(
        'Update: RA-10479 needs your reply.',
        'attention',
      );
      expect(tileCount('Needs my reply')).toBe('2');
    });

    it('a row click opens the drawer with focus return to that row', async () => {
      const { row, open, store, closed } = await setup('/esco/tickets');
      row('RA-10482').click();
      expect(store.openId()).toBe('RA-10482');
      expect(open).toHaveBeenCalledWith(expect.anything(), {
        data: { id: 'RA-10482' },
        ariaLabelledBy: 'drawer-title',
        restoreFocus: false,
      });
      closed.next(undefined);
      expect(store.openId()).toBeNull();
      expect(document.activeElement).toBe(row('RA-10482'));
    });

    it('ESCO rows show the attention stripe on Awaiting', async () => {
      const { row } = await setup('/esco/tickets');
      expect(row('RA-10482').textContent).toContain('Action required');
    });
  });

  describe('Company', () => {
    it('shows the Work queue tiles, buckets and chips', async () => {
      const { el, tileCount } = await setup('/company/queue');
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Work queue');
      expect(el.textContent).toContain(
        'All ESCO disputes and inquiries. Assign, reprioritize and flag directly from the list.',
      );
      expect(tileCount('Open')).toBe('11');
      expect(tileCount('Past target age')).toBe('6');
      expect(tileCount('Flagged')).toBe('4');
      expect(tileCount('Escalated')).toBe('6');
      expect(tileCount('Unassigned')).toBe('3');
      const labels = Array.from(
        el.querySelectorAll('[data-part="count"] + span'),
      ).map((s) => s.textContent?.trim());
      expect(labels).toEqual([
        'Open',
        'Past target age',
        'Flagged',
        'Escalated',
        'Unassigned',
      ]);
      expect(el.querySelector('ras-aging-buckets')).not.toBeNull();
      const chips = Array.from(
        el.querySelectorAll('[role="group"][aria-label="Filter"] button'),
      ).map((c) => c.textContent?.trim());
      expect(chips).toEqual([
        'All',
        'Flagged',
        'Escalated',
        'Unassigned',
        'Past target age',
      ]);
    });

    it('the tile grid is 5 columns from lg for Company', async () => {
      const { el } = await setup('/company/queue');
      const grid = tileGrid(el);
      expect(grid?.classList).toContain('grid-cols-2');
      expect(grid?.classList).toContain('lg:grid-cols-5');
    });

    it('the tile grid is 5 columns from lg for the ESCO', async () => {
      const { el } = await setup('/esco/tickets');
      const grid = tileGrid(el);
      expect(grid?.classList).toContain('grid-cols-2');
      expect(grid?.classList).toContain('lg:grid-cols-5');
    });

    it('the Escalated chip and tile filter to the open escalated tickets', async () => {
      const { el, tile, render, rowIds } = await setup('/company/queue');
      const chip = Array.from(
        el.querySelectorAll('[role="group"][aria-label="Filter"] button'),
      ).find((c) => c.textContent?.trim() === 'Escalated') as HTMLButtonElement;
      chip.click();
      render();
      expect(rowIds().sort()).toEqual([
        'RA-10452',
        'RA-10458',
        'RA-10461',
        'RA-10466',
        'RA-10474',
        'RA-10482',
      ]);
      expect(tile('Escalated').getAttribute('aria-pressed')).toBe('true');
      tile('Escalated').click();
      render();
      expect(tile('Escalated').getAttribute('aria-pressed')).toBe('false');
      expect(tile('Open').getAttribute('aria-pressed')).toBe('true');
    });

    it('the Escalated tile follows the operating company', async () => {
      const { tileCount, render, store } = await setup('/company/queue');
      store.setOpco('O&R');
      render();
      expect(tileCount('Escalated')).toBe('2');
    });

    it('the flag toggle toasts and never opens the drawer', async () => {
      const { row, render, show, open, store } = await setup('/company/queue');
      (
        row('RA-10461').querySelector(
          'button[aria-label="Flag RA-10461"]',
        ) as HTMLButtonElement
      ).click();
      render();
      expect(show).toHaveBeenCalledWith(
        'RA-10461 flagged for prioritization',
        'default',
      );
      expect(open).not.toHaveBeenCalled();
      expect(store.tickets().find((t) => t.id === 'RA-10461')?.flagged).toBe(
        true,
      );
    });

    it('assigning RA-10485 to EDI Support makes it In progress', async () => {
      const { row, render, show, store } = await setup('/company/queue');
      const select = row('RA-10485').querySelector(
        'select[aria-label="Assignee for RA-10485"]',
      ) as HTMLSelectElement;
      select.value = 'group:EDI Support';
      select.dispatchEvent(new Event('change'));
      render();
      expect(store.tickets().find((t) => t.id === 'RA-10485')?.status).toBe(
        'In progress',
      );
      expect(show).toHaveBeenCalledWith(
        'RA-10485 assigned to EDI Support',
        'default',
      );
    });

    it('the priority select changes the priority with a toast', async () => {
      const { row, render, show } = await setup('/company/queue');
      const select = row('RA-10461').querySelector(
        'select[aria-label="Priority for RA-10461"]',
      ) as HTMLSelectElement;
      select.value = 'Urgent';
      select.dispatchEvent(new Event('change'));
      render();
      expect(show).toHaveBeenCalledWith(
        'RA-10461 priority set to Urgent',
        'default',
      );
      expect(row('RA-10461').textContent).toContain('ESCO asked: Medium');
    });

    it('the 15+ days bucket filters to three rows', async () => {
      const { el, render, rowIds } = await setup('/company/queue');
      const bucket = Array.from(
        el.querySelectorAll('ras-aging-buckets button'),
      ).find((b) => b.textContent?.includes('15+ days')) as HTMLButtonElement;
      bucket.click();
      render();
      expect(rowIds().sort()).toEqual(['RA-10452', 'RA-10458', 'RA-10461']);
    });

    it('the Aging view lists rows oldest first', async () => {
      const { el, rowIds } = await setup('/company/aging');
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Aging view');
      expect(rowIds().slice(0, 3)).toEqual([
        'RA-10452',
        'RA-10461',
        'RA-10458',
      ]);
    });

    it('the Flagged view has its title and filter', async () => {
      const { el, rowIds } = await setup('/company/flagged');
      expect(el.querySelector('h1')?.textContent?.trim()).toBe(
        'Flagged for prioritization',
      );
      expect(rowIds().length).toBe(4);
    });

    it('Simulate an incoming ticket prepends RA-10489 with an attention toast', async () => {
      const { button, render, show, store } = await setup('/company/queue');
      button('Simulate an incoming ticket').click();
      render();
      expect(show).toHaveBeenCalledWith(
        'New urgent ticket RA-10489 from Northgate Energy',
        'attention',
      );
      expect(store.tickets()[0].id).toBe('RA-10489');
    });
  });
});
