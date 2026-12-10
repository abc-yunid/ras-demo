import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FlagToggle } from './flag-toggle';

@Component({
  imports: [FlagToggle],
  template: `
    <div
      role="row"
      tabindex="0"
      (click)="rowClicks = rowClicks + 1"
      (keydown.enter)="rowClicks = rowClicks + 1"
    >
      <ras-flag-toggle
        ticketId="RA-10461"
        [flagged]="flagged()"
        [long]="long()"
        (flagToggle)="toggles = toggles + 1"
      />
    </div>
  `,
})
class Host {
  readonly flagged = signal(false);
  readonly long = signal(false);
  toggles = 0;
  rowClicks = 0;
}

describe('FlagToggle', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = () =>
      (fixture.nativeElement as HTMLElement).querySelector(
        'button',
      ) as HTMLButtonElement;
    return { fixture, button };
  }

  it('offers to flag when unflagged', () => {
    const { button } = setup();
    expect(button().textContent?.trim()).toBe('⚐ Flag');
    expect(button().getAttribute('aria-label')).toBe('Flag RA-10461');
    expect(button().getAttribute('aria-pressed')).toBe('false');
    expect(button().classList).toContain('rounded-sm');
    expect(button().type).toBe('button');
  });

  it('offers to remove the flag when flagged, in the flag colours', () => {
    const { fixture, button } = setup();
    fixture.componentInstance.flagged.set(true);
    fixture.detectChanges();
    expect(button().textContent?.trim()).toBe('⚑ Flagged');
    expect(button().getAttribute('aria-label')).toBe(
      'Remove flag from RA-10461',
    );
    expect(button().getAttribute('aria-pressed')).toBe('true');
    expect(button().classList).toContain('bg-flag-50');
    expect(button().classList).toContain('text-flag');
    expect(button().classList).toContain('font-semibold');
  });

  it('has a long form', () => {
    const { fixture, button } = setup();
    fixture.componentInstance.long.set(true);
    fixture.detectChanges();
    expect(button().textContent?.trim()).toBe('⚐ Flag for prioritization');
    fixture.componentInstance.flagged.set(true);
    fixture.detectChanges();
    expect(button().textContent?.trim()).toBe('⚑ Flagged for prioritization');
  });

  it('emits once and never reaches the row', () => {
    const { fixture, button } = setup();
    button().click();
    button().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(fixture.componentInstance.toggles).toBe(1);
    expect(fixture.componentInstance.rowClicks).toBe(0);
  });
});
