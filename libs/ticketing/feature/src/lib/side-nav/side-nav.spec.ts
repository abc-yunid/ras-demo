import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { SideNav } from './side-nav';

describe('SideNav', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: TICKETING_CLOCK,
          useValue: () => Date.UTC(2026, 11, 10, 12),
        },
      ],
    });
    const fixture = TestBed.createComponent(SideNav);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, store: TestBed.inject(TicketStore) };
  }

  it('lists the ESCO items with links', () => {
    const { el } = setup();
    const links = Array.from(el.querySelectorAll('a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/esco/tickets',
      '/esco/new',
      '/esco/needs-reply',
    ]);
  });

  it('switches to the Company items with the role', () => {
    const { fixture, el, store } = setup();
    store.enter('company', 'queue');
    fixture.detectChanges();
    expect(
      Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href')),
    ).toEqual(['/company/queue', '/company/flagged', '/company/aging']);
  });

  it('greys a zero count instead of marking it hot', () => {
    const { fixture, el, store } = setup();
    store.setOpco('O&R');
    store.enter('esco', 'mine');
    fixture.detectChanges();
    const counts = Array.from(
      el.querySelectorAll('[data-part="count"]'),
    ) as HTMLElement[];
    expect(counts.map((c) => c.textContent?.trim())).toEqual(['1', '0']);
    expect(counts[1].classList).toContain('bg-gray-100');
    expect(counts[1].classList).not.toContain('bg-attention-50');
  });
});
