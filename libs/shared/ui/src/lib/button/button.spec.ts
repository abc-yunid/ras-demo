import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button rasButton id="default">Pay bill</button>
    <button rasButton="secondary" id="secondary">Cancel</button>
    <a rasButton="link" id="link" href="/help">Help</a>
  `,
})
class Host {}

describe('Button', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `#${id}`,
      ) as HTMLElement;
  }

  it('defaults to the primary variant when no value is given', () => {
    const el = render()('default');
    expect(el.classList).toContain('bg-primary');
    expect(el.classList).toContain('rounded-pill');
  });

  it('applies the secondary and link variants', () => {
    const q = render();
    expect(q('secondary').classList).toContain('bg-white');
    expect(q('secondary').classList).toContain('border-primary');
    expect(q('link').classList).toContain('underline');
    expect(q('link').classList).not.toContain('rounded-pill');
  });
});
