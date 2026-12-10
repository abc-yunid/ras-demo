import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Priority } from '@ras/ticketing/domain';
import { PrioritySelect } from './priority-select';

@Component({
  imports: [PrioritySelect],
  template: `
    <div
      role="row"
      tabindex="0"
      (click)="rowClicks = rowClicks + 1"
      (keydown.enter)="rowClicks = rowClicks + 1"
    >
      <ras-priority-select
        [value]="value()"
        ariaLabel="Priority for RA-10461"
        (valueChange)="changes.push($event)"
      />
    </div>
  `,
})
class Host {
  readonly value = signal<Priority>('Medium');
  readonly changes: Priority[] = [];
  rowClicks = 0;
}

describe('PrioritySelect', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const select = (fixture.nativeElement as HTMLElement).querySelector(
      'select',
    ) as HTMLSelectElement;
    return { fixture, select };
  }

  it('is a labelled sm select over the four priorities, on the current value', () => {
    const { select } = setup();
    expect(select.getAttribute('aria-label')).toBe('Priority for RA-10461');
    expect(select.classList).toContain('h-9');
    expect(Array.from(select.options).map((o) => o.value)).toEqual([
      'Urgent',
      'High',
      'Medium',
      'Low',
    ]);
    expect(select.value).toBe('Medium');
  });

  it('emits the chosen priority', () => {
    const { fixture, select } = setup();
    select.value = 'Urgent';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.changes).toEqual(['Urgent']);
  });

  it('does not let click or Enter reach the row', () => {
    const { fixture, select } = setup();
    select.click();
    select.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(fixture.componentInstance.rowClicks).toBe(0);
  });
});
