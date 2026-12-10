import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Input } from './input';

@Component({
  imports: [Input],
  template: `
    <input rasInput id="md" />
    <input rasInput size="sm" type="search" id="sm" />
    <textarea rasInput id="area"></textarea>
    <textarea rasInput size="sm" id="areasm"></textarea>
  `,
})
class Host {}

describe('Input', () => {
  function q() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `#${id}`,
      ) as HTMLElement;
  }

  it('md is the square underline field with an error tint', () => {
    const el = q()('md');
    for (const c of [
      'w-full',
      'border-b-2',
      'border-gray-600',
      'text-base',
      'aria-invalid:bg-error-bg',
    ])
      expect(el.classList).toContain(c);
    expect(el.classList).not.toContain('rounded-sm');
  });

  it('sm is the compact boxed control', () => {
    const el = q()('sm');
    for (const c of [
      'h-9',
      'rounded-sm',
      'border',
      'border-gray-600',
      'text-sm',
    ])
      expect(el.classList).toContain(c);
    expect(el.classList).not.toContain('border-b-2');
  });

  it('gives textareas their minimum heights', () => {
    const query = q();
    expect(query('area').classList).toContain('min-h-28');
    expect(query('areasm').classList).toContain('min-h-17.5');
    expect(query('areasm').classList).not.toContain('h-9');
  });
});
