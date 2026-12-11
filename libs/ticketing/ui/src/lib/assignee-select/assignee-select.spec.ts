import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AssigneeSelect } from './assignee-select';

@Component({
  imports: [AssigneeSelect],
  template: `
    <div
      role="row"
      tabindex="0"
      (click)="rowClicks = rowClicks + 1"
      (keydown.enter)="rowClicks = rowClicks + 1"
    >
      <ras-assignee-select
        [value]="value()"
        ariaLabel="Assignee for RA-10485"
        (valueChange)="changes.push($event)"
      />
    </div>
  `,
})
class Host {
  readonly value = signal('person:Marcus Bell');
  readonly changes: string[] = [];
  rowClicks = 0;
}

describe('AssigneeSelect', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const select = (fixture.nativeElement as HTMLElement).querySelector(
      'select',
    ) as HTMLSelectElement;
    return { fixture, select };
  }

  it('offers Unassigned, then People and Groups optgroups', () => {
    const { select } = setup();
    expect(select.getAttribute('aria-label')).toBe('Assignee for RA-10485');
    expect(select.options[0].value).toBe('');
    expect(select.options[0].textContent?.trim()).toBe('Unassigned');
    const groups = Array.from(select.querySelectorAll('optgroup'));
    expect(groups.map((g) => g.label)).toEqual([
      'People',
      'Groups and business owners',
    ]);
    expect(groups[0].children.length).toBe(5);
    expect(groups[1].children.length).toBe(6);
    expect((groups[1].children[5] as HTMLOptionElement).value).toBe(
      'group:Retail Choice – Escalations',
    );
    expect((groups[1].children[3] as HTMLOptionElement).value).toBe(
      'group:EDI Support',
    );
    expect(select.value).toBe('person:Marcus Bell');
  });

  it('emits the chosen assignee and keeps clicks off the row', () => {
    const { fixture, select } = setup();
    select.value = 'group:EDI Support';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    select.click();
    select.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(fixture.componentInstance.changes).toEqual(['group:EDI Support']);
    expect(fixture.componentInstance.rowClicks).toBe(0);
  });
});
