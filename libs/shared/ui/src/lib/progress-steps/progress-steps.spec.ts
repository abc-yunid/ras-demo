import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProgressSteps } from './progress-steps';

const STEPS = ['New', 'In progress', 'Awaiting ESCO', 'Resolved', 'Closed'];

@Component({
  imports: [ProgressSteps],
  template: `<ras-progress-steps
    label="Progress"
    [steps]="steps"
    [current]="current()"
  />`,
})
class Host {
  readonly steps = STEPS;
  readonly current = signal('Awaiting ESCO');
}

describe('ProgressSteps', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const items = () => Array.from(el.querySelectorAll('li')) as HTMLElement[];
    const isDone = (li: HTMLElement) =>
      li
        .querySelector('[data-part="dot"]')
        ?.classList.contains('bg-brand-cyan');
    return { fixture, el, items, isDone };
  }

  it('renders a labelled ordered list of every step', () => {
    const { el, items } = setup();
    expect(el.querySelector('ol')?.getAttribute('aria-label')).toBe('Progress');
    expect(items().map((li) => li.textContent?.trim())).toEqual(STEPS);
  });

  it('marks steps before the current one done and the current one aria-current', () => {
    const { items, isDone } = setup();
    const li = items();
    expect(li.map(isDone)).toEqual([true, true, false, false, false]);
    expect(li[2].getAttribute('aria-current')).toBe('step');
    expect(li[2].classList).toContain('text-primary-dark');
    expect(li[2].querySelector('[data-part="dot"]')?.classList).toContain(
      'ring-primary-100',
    );
    expect(li[3].hasAttribute('aria-current')).toBe(false);
    expect(li[4].classList).toContain('text-ink-muted');
  });

  it('marks four done and the last current when Closed', () => {
    const { fixture, items, isDone } = setup();
    fixture.componentInstance.current.set('Closed');
    fixture.detectChanges();
    expect(items().map(isDone)).toEqual([true, true, true, true, false]);
    expect(items()[4].getAttribute('aria-current')).toBe('step');
  });

  it('keeps its decorations out of the accessibility tree', () => {
    const { el } = setup();
    const decorations = el.querySelectorAll('[data-part]');
    expect(decorations.length).toBe(9); // five dots, four connectors
    decorations.forEach((d) =>
      expect(d.getAttribute('aria-hidden')).toBe('true'),
    );
  });
});
