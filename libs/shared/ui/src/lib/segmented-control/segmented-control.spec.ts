import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SegmentedControl } from './segmented-control';

type RoleValue = 'esco' | 'company';

@Component({
  imports: [SegmentedControl],
  template: `
    <ras-segmented
      label="View as"
      [options]="options"
      [(value)]="role"
      [tone]="tone()"
    />
  `,
})
class Host {
  readonly options = [
    { value: 'esco', label: 'ESCO view' },
    { value: 'company', label: 'Company view' },
  ] as const;
  readonly role = signal<RoleValue>('esco');
  readonly tone = signal<'primary' | 'neutral'>('primary');
}

describe('SegmentedControl', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = () =>
      Array.from(el.querySelectorAll('button')) as HTMLButtonElement[];
    return { fixture, el, buttons };
  }

  it('renders a labelled group of native buttons', () => {
    const { el, buttons } = setup();
    const group = el.querySelector('[role="group"]');
    expect(group?.getAttribute('aria-label')).toBe('View as');
    expect(buttons().map((b) => b.textContent?.trim())).toEqual([
      'ESCO view',
      'Company view',
    ]);
    expect(buttons().every((b) => b.type === 'button')).toBe(true);
  });

  it('does not clip the focus ring: no overflow-hidden, pill corners on the end buttons', () => {
    const { el, buttons } = setup();
    const group = el.querySelector('[role="group"]') as HTMLElement;
    expect(group.classList).not.toContain('overflow-hidden');
    expect(buttons()[0].classList).toContain('first:rounded-l-pill');
    expect(buttons()[1].classList).toContain('last:rounded-r-pill');
  });

  it('marks the current option pressed', () => {
    const { buttons } = setup();
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('true');
    expect(buttons()[1].getAttribute('aria-pressed')).toBe('false');
    expect(buttons()[0].classList).toContain('bg-primary');
  });

  it('writes a click back through the two-way binding', () => {
    const { fixture, buttons } = setup();
    buttons()[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.role()).toBe('company');
    expect(buttons()[1].getAttribute('aria-pressed')).toBe('true');
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('keeps every option in the tab order', () => {
    const { buttons } = setup();
    expect(buttons().every((b) => b.tabIndex === 0)).toBe(true);
  });

  it('has a neutral tone with a thin grey border', () => {
    const { fixture, el, buttons } = setup();
    fixture.componentInstance.tone.set('neutral');
    fixture.detectChanges();
    const group = el.querySelector('[role="group"]') as HTMLElement;
    expect(group.classList).toContain('border-gray-600');
    expect(buttons()[1].classList).toContain('text-ink');
  });
});
