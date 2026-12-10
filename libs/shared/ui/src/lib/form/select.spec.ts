import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Select } from './select';

@Component({
  imports: [Select],
  template: `
    <select rasSelect id="md">
      <option>A</option>
    </select>
    <select rasSelect size="sm" id="sm">
      <option>A</option>
    </select>
  `,
})
class Host {}

describe('Select', () => {
  function q() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `#${id}`,
      ) as HTMLSelectElement;
  }

  it('md underlines like a text field', () => {
    const el = q()('md');
    expect(el.classList).toContain('border-b-2');
    expect(el.classList).toContain('text-base');
  });

  it('sm is boxed, compact and stays a single-line dropdown', () => {
    const el = q()('sm');
    expect(el.classList).toContain('h-9');
    expect(el.classList).toContain('rounded-sm');
    expect(el.classList).toContain('text-sm');
    expect(el.multiple).toBe(false);
  });
});
