import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { ticketingRoutes } from '../ticketing.routes';

const NOW = Date.UTC(2026, 11, 10, 12);

async function setup(url = '/') {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(ticketingRoutes),
      { provide: TICKETING_CLOCK, useValue: () => NOW },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  harness.fixture.detectChanges();
  const el = harness.fixture.nativeElement as HTMLElement;
  const router = TestBed.inject(Router);
  const store = TestBed.inject(TicketStore);
  const navLink = (label: string) =>
    Array.from(el.querySelectorAll('nav[aria-label="Ticketing"] a')).find((a) =>
      a.textContent?.trim().startsWith(label),
    ) as HTMLAnchorElement;
  const count = (label: string) =>
    navLink(label).querySelector('[data-part="count"]') as HTMLElement | null;
  const go = async (path: string) => {
    await harness.navigateByUrl(path);
    harness.fixture.detectChanges();
  };
  return { harness, el, router, store, navLink, count, go };
}

describe('TicketingPage', () => {
  it('redirects the empty path to /esco/tickets', async () => {
    const { router } = await setup('/');
    expect(router.url).toBe('/esco/tickets');
  });

  it('renders the header, the Ticketing nav and main', async () => {
    const { el } = await setup('/esco/tickets');
    expect(el.querySelector('ras-app-header')).not.toBeNull();
    expect(
      el.querySelector('a[aria-label="conEdison Retail Access Portal home"]'),
    ).not.toBeNull();
    const main = el.querySelector('main#main') as HTMLElement;
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(el.querySelector('nav[aria-label="Ticketing"]')).not.toBeNull();
    expect(el.querySelector('ras-toast-outlet')).not.toBeNull();
  });

  it('shows the ESCO nav with counts and the hot Needs my reply', async () => {
    const { el, count, navLink } = await setup('/esco/tickets');
    expect(el.querySelector('nav h2')?.textContent?.trim()).toBe(
      'ESCO ticketing',
    );
    expect(count('My tickets')?.textContent?.trim()).toBe('3');
    expect(count('My tickets')?.classList).not.toContain('bg-attention-50');
    expect(count('New ticket')).toBeNull();
    expect(count('Needs my reply')?.textContent?.trim()).toBe('1');
    expect(count('Needs my reply')?.classList).toContain('bg-attention-50');
    expect(navLink('My tickets').getAttribute('aria-current')).toBe('page');
    expect(navLink('Needs my reply').hasAttribute('aria-current')).toBe(false);
  });

  it('applies the view preset on navigation and focuses main', async () => {
    const { store, go, navLink, el } = await setup('/esco/tickets');
    expect(document.activeElement).not.toBe(el.querySelector('#main'));
    store.toggleTile('resolved');
    await go('/esco/needs-reply');
    expect(store.view()).toBe('action');
    expect(store.filter()).toBe('action');
    expect(navLink('Needs my reply').getAttribute('aria-current')).toBe('page');
    expect(document.activeElement).toBe(el.querySelector('#main'));
  });

  it('re-applies the preset when the current item is clicked', async () => {
    const { store, navLink, harness } = await setup('/esco/needs-reply');
    store.setFilter('all');
    navLink('Needs my reply').click();
    harness.fixture.detectChanges();
    expect(store.filter()).toBe('action');
  });

  it('the role toggle switches to Company: route, persona, search, counts', async () => {
    const { el, router, store, harness, count } = await setup('/esco/tickets');
    store.setQuery('metro');
    const company = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Company view',
    ) as HTMLButtonElement;
    company.click();
    await harness.fixture.whenStable();
    harness.fixture.detectChanges();
    expect(router.url).toBe('/company/queue');
    expect(store.role()).toBe('company');
    expect(store.q()).toBe('');
    expect(el.textContent).toContain('Priya Natarajan');
    expect(el.textContent).toContain('Retail Choice, Con Edison');
    expect(el.querySelector('[data-part="avatar"]')?.textContent?.trim()).toBe(
      'PN',
    );
    expect(el.querySelector('nav h2')?.textContent?.trim()).toBe(
      'Retail Choice',
    );
    expect(count('Work queue')?.textContent?.trim()).toBe('11');
    expect(count('Flagged')?.textContent?.trim()).toBe('4');
    expect(count('Flagged')?.classList).toContain('bg-attention-50');
    expect(count('Aging view')?.textContent?.trim()).toBe('6');
    expect(count('Aging view')?.classList).toContain('bg-attention-50');
  });

  it('shows the ESCO persona', async () => {
    const { el } = await setup('/esco/tickets');
    expect(el.querySelector('[data-part="avatar"]')?.textContent?.trim()).toBe(
      'HL',
    );
    expect(el.textContent).toContain('Dana Reyes');
    expect(el.textContent).toContain('Harbor Light Energy');
  });

  it('the opco select filters the counts', async () => {
    const { el, harness, count, store } = await setup('/company/queue');
    const select = el.querySelector(
      'select[aria-label="Operating company"]',
    ) as HTMLSelectElement;
    expect(
      Array.from(select.options).map((o) => o.textContent?.trim()),
    ).toEqual(['All', 'CECONY', 'O&R']);
    select.value = 'O&R';
    select.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    expect(store.opco()).toBe('O&R');
    expect(count('Work queue')?.textContent?.trim()).toBe('4');
  });

  it('enters the Company role from a Company URL', async () => {
    const { store } = await setup('/company/flagged');
    expect(store.role()).toBe('company');
    expect(store.filter()).toBe('flagged');
  });

  it('sets the page title from the route', async () => {
    await setup('/company/flagged');
    expect(document.title).toBe('Flagged for prioritization');
  });

  it('sends unknown paths to /esco/tickets', async () => {
    const { router } = await setup('/nowhere');
    expect(router.url).toBe('/esco/tickets');
  });
});
