import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StatTile, StatTileTone } from './stat-tile';

@Component({
  imports: [StatTile],
  template: `
    <button
      [rasStatTile]="tone()"
      id="tile"
      [pressed]="on()"
      (click)="clicks = clicks + 1"
    >
      <span class="font-display text-h1 font-extrabold">3</span>
      <span class="text-sm text-ink-muted">Open tickets</span>
    </button>
    <button rasStatTile id="bare">x</button>
  `,
})
class Host {
  readonly tone = signal<StatTileTone>('primary');
  readonly on = signal(false);
  clicks = 0;
}

describe('StatTile', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const q = (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `#${id}`,
      ) as HTMLButtonElement;
    return { fixture, q };
  }

  it('defaults to the brand-cyan top border, type button, small corners', () => {
    const { q } = setup();
    expect(q('bare').classList).toContain('border-t-brand-cyan');
    expect(q('bare').classList).toContain('rounded-sm');
    expect(q('bare').getAttribute('type')).toBe('button');
  });

  it.each([
    ['primary', 'border-t-brand-cyan'],
    ['attention', 'border-t-attention'],
    ['flag', 'border-t-flag'],
    ['error', 'border-t-error'],
  ] as const)('maps tone %s to %s', (tone, cls) => {
    const { fixture, q } = setup();
    fixture.componentInstance.tone.set(tone);
    fixture.detectChanges();
    expect(q('tile').classList).toContain(cls);
  });

  it('toggles aria-pressed and the pressed ring', () => {
    const { fixture, q } = setup();
    expect(q('tile').getAttribute('aria-pressed')).toBe('false');
    fixture.componentInstance.on.set(true);
    fixture.detectChanges();
    expect(q('tile').getAttribute('aria-pressed')).toBe('true');
    expect(q('tile').classList).toContain(
      'shadow-[inset_0_0_0_2px_var(--color-primary)]',
    );
  });

  it('projects its number and label and fires (click)', () => {
    const { fixture, q } = setup();
    expect(q('tile').textContent).toContain('Open tickets');
    q('tile').click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
