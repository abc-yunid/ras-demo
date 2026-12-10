import { InteractivityChecker } from '@angular/cdk/a11y';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DRAWER_SLIDE_MS, DrawerService } from './drawer-service';

@Component({
  template: `
    <button type="button" aria-label="Close" (click)="drawer.close()">×</button>
    <h2 id="drawer-title">{{ data.title }}</h2>
    <a href="#more">More</a>
  `,
})
class DrawerContent {
  readonly drawer = inject(DrawerService);
  readonly data = inject<{ title: string }>(DIALOG_DATA);
}

@Component({
  template: `
    <button type="button" id="row">RA-10482</button>
    <button type="button" id="other">Other</button>
  `,
})
class Host {}

type MatchMedia = typeof window.matchMedia;

/** jsdom has no layout, so CDK sees every element as invisible and unfocusable. */
@Injectable()
class LayoutlessChecker extends InteractivityChecker {
  override isVisible(): boolean {
    return true;
  }
}

describe('DrawerService', () => {
  let original: MatchMedia | undefined;

  function animated() {
    window.matchMedia = vi.fn(
      () => ({ matches: false }) as MediaQueryList,
    ) as unknown as MatchMedia;
  }

  beforeEach(() => {
    original = window.matchMedia;
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        { provide: InteractivityChecker, useClass: LayoutlessChecker },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(DrawerService).close();
    vi.runAllTimers();
    vi.useRealTimers();
    (window as { matchMedia?: MatchMedia }).matchMedia = original;
    document.body.innerHTML = '';
  });

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    document.body.appendChild(fixture.nativeElement);
    const row = document.getElementById('row') as HTMLButtonElement;
    row.focus();
    const service = TestBed.inject(DrawerService);
    return { fixture, row, service };
  }

  async function open(
    service: DrawerService,
    title = 'Customer billed twice',
    restoreFocus?: string | boolean,
  ) {
    const ref = service.open(DrawerContent, {
      data: { title },
      ariaLabelledBy: 'drawer-title',
      restoreFocus,
    });
    await vi.advanceTimersByTimeAsync(50);
    return ref;
  }

  const panel = () =>
    document.querySelector('[role="dialog"]') as HTMLElement | null;
  const title = () => document.getElementById('drawer-title')?.textContent;

  it('opens a labelled modal dialog and focuses the close button', async () => {
    const { service } = await setup();
    await open(service);
    expect(panel()?.getAttribute('aria-modal')).toBe('true');
    expect(panel()?.getAttribute('aria-labelledby')).toBe('drawer-title');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
    expect(service.isOpen()).toBe(true);
  });

  it('slides the panel in from off-screen', async () => {
    const { service } = await setup();
    const ref = await open(service);
    const pane = ref.overlayRef.overlayElement;
    expect(pane.classList).toContain('transition-transform');
    expect(pane.classList).toContain('motion-reduce:transition-none');
    expect(pane.classList).not.toContain('translate-x-full');
  });

  it('animates the Escape close and returns focus to the row', async () => {
    animated();
    const { service, row } = await setup();
    const ref = await open(service);
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(service.isOpen()).toBe(false);
    expect(ref.overlayRef.overlayElement.classList).toContain(
      'translate-x-full',
    );
    await vi.advanceTimersByTimeAsync(DRAWER_SLIDE_MS - 1);
    expect(panel()).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(panel()).toBeNull();
    await vi.advanceTimersByTimeAsync(50);
    expect(document.activeElement).toBe(row);
  });

  it('stays off-screen when closed before the reveal frame', async () => {
    animated();
    const { service } = await setup();
    const ref = service.open(DrawerContent, {
      data: { title: 'A' },
      ariaLabelledBy: 'drawer-title',
    });
    service.close();
    await vi.advanceTimersByTimeAsync(16);
    expect(ref.overlayRef.overlayElement.classList).toContain(
      'translate-x-full',
    );
  });

  it('animates the backdrop-click close the same way', async () => {
    animated();
    const { service } = await setup();
    await open(service);
    (document.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
    await vi.advanceTimersByTimeAsync(DRAWER_SLIDE_MS - 1);
    expect(panel()).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(panel()).toBeNull();
  });

  it('marks the backdrop fade important so it outranks the overlay CSS CDK injects unlayered', async () => {
    const { service } = await setup();
    await open(service);
    const backdrop = document.querySelector(
      '.cdk-overlay-backdrop',
    ) as HTMLElement;
    // CDK's runtime styles set 400ms (and 1ms under reduced motion) outside any
    // layer, so a plain layered utility loses; the browser drive measures it.
    expect(backdrop.classList).toContain('duration-200!');
    expect(backdrop.classList).toContain('motion-reduce:transition-none!');
  });

  it('closes once when close() is called twice', async () => {
    animated();
    const { service } = await setup();
    const ref = await open(service);
    const closed = vi.fn();
    ref.closed.subscribe(closed);
    service.close();
    service.close();
    await vi.advanceTimersByTimeAsync(DRAWER_SLIDE_MS * 2);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('keeps a drawer opened during the previous slide-out', async () => {
    animated();
    const { service } = await setup();
    await open(service, 'A');
    service.close();
    await open(service, 'B');
    await vi.advanceTimersByTimeAsync(DRAWER_SLIDE_MS);
    expect(service.isOpen()).toBe(true);
    expect(title()).toBe('B');
    expect(document.querySelectorAll('[role="dialog"]').length).toBe(1);
  });

  it('replaces an open drawer at once on a second open()', async () => {
    const { service } = await setup();
    await open(service, 'A');
    await open(service, 'B');
    expect(document.querySelectorAll('[role="dialog"]').length).toBe(1);
    expect(title()).toBe('B');
  });

  it('closes synchronously without matchMedia (reduced motion)', async () => {
    (window as { matchMedia?: MatchMedia }).matchMedia = undefined;
    const { service } = await setup();
    await open(service);
    service.close();
    expect(panel()).toBeNull();
  });

  it('closes synchronously under prefers-reduced-motion', async () => {
    window.matchMedia = vi.fn(
      () => ({ matches: true }) as MediaQueryList,
    ) as unknown as MatchMedia;
    const { service } = await setup();
    await open(service);
    service.close();
    expect(panel()).toBeNull();
  });

  it('does nothing when close() runs with nothing open', async () => {
    const { service } = await setup();
    expect(() => service.close()).not.toThrow();
    expect(service.isOpen()).toBe(false);
  });

  it('restores focus to a selector when given one', async () => {
    const { service } = await setup();
    await open(service, 'A', '#other');
    service.close();
    await vi.advanceTimersByTimeAsync(50);
    expect(document.activeElement?.id).toBe('other');
  });
});
