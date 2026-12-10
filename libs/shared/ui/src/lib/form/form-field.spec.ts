import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField } from './form-field';

@Component({
  imports: [FormField],
  template: `
    <ras-field
      #f="rasField"
      label="Subject"
      for="subject"
      hint="Short summary"
      [error]="error()"
    >
      <input
        id="subject"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="f.describedBy()"
      />
    </ras-field>
    <ras-field label="Category" for="cat"><select id="cat"></select></ras-field>
  `,
})
class Host {
  readonly error = signal<string | null>(null);
}

describe('FormField', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el };
  }

  it('labels the projected control', () => {
    const { el } = setup();
    const label = el.querySelector('label[for="subject"]');
    expect(label?.textContent?.trim()).toBe('Subject');
    expect(el.querySelector('ras-field #subject')).not.toBeNull();
  });

  it('renders the hint under <for>-hint', () => {
    const { el } = setup();
    expect(el.querySelector('#subject-hint')?.textContent?.trim()).toBe(
      'Short summary',
    );
    expect(el.querySelector('#cat-hint')).toBeNull();
  });

  it('renders the error under <for>-error only when set, on white', () => {
    const { fixture, el } = setup();
    expect(el.querySelector('#subject-error')).toBeNull();
    fixture.componentInstance.error.set(
      'Add a subject of at least 5 characters.',
    );
    fixture.detectChanges();
    const err = el.querySelector('#subject-error') as HTMLElement;
    expect(err.textContent?.trim()).toBe(
      'Add a subject of at least 5 characters.',
    );
    expect(err.classList).toContain('text-error');
    expect(err.className).not.toContain('bg-error-bg');
  });

  it('exposes describedBy ids for the consumer to bind', () => {
    const { fixture, el } = setup();
    const input = el.querySelector('#subject') as HTMLElement;
    expect(input.getAttribute('aria-describedby')).toBe('subject-hint');
    fixture.componentInstance.error.set('Bad');
    fixture.detectChanges();
    expect(input.getAttribute('aria-describedby')).toBe(
      'subject-error subject-hint',
    );
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
