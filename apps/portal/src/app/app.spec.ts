import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the skip link and the prototype ribbon, with no header or footer', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('a[href="#main"]')?.textContent).toContain(
      'Skip to main content',
    );
    const ribbon = el.querySelector('[role="note"]');
    expect(ribbon?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Prototype · sample data only · not a live Con Edison system',
    );
    expect(el.querySelector('header')).toBeNull();
    expect(el.querySelector('footer')).toBeNull();
  });

  it('the skip link moves focus to #main without changing the URL', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const main = document.createElement('main');
    main.id = 'main';
    main.tabIndex = -1;
    document.body.appendChild(main);
    try {
      const link = (fixture.nativeElement as HTMLElement).querySelector(
        'a[href="#main"]',
      ) as HTMLAnchorElement;
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      });
      link.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(main);
    } finally {
      main.remove();
    }
  });
});
