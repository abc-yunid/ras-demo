import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RadioTile } from './radio-tile';

@Component({
  imports: [RadioTile],
  template: `
    <label rasRadioTile id="a"
      ><input type="radio" name="t" value="Dispute" checked /> Dispute</label
    >
    <label rasRadioTile id="b"
      ><input type="radio" name="t" value="Inquiry" /> Inquiry</label
    >
  `,
})
class Host {}

describe('RadioTile', () => {
  it('styles the label and the checked state through :has()', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const a = el.querySelector('#a') as HTMLElement;
    expect(a.classList).toContain('rounded-sm');
    expect(a.classList).toContain('has-[:checked]:bg-primary-50');
    expect(a.classList).toContain('has-[:checked]:text-primary-dark');
  });

  it('checks its native radio when the label is clicked', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('#b') as HTMLElement).click();
    expect(
      (el.querySelector('input[value="Inquiry"]') as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (el.querySelector('input[value="Dispute"]') as HTMLInputElement).checked,
    ).toBe(false);
  });
});
