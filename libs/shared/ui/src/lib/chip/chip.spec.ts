import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Chip } from './chip';

@Component({
  imports: [Chip],
  template: `
    <button rasChip id="chip" [pressed]="on()" (click)="clicks = clicks + 1">
      Needs my reply
    </button>
    <button rasChip type="submit" id="typed">All</button>
  `,
})
class Host {
  readonly on = signal(false);
  clicks = 0;
}

describe('Chip', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const q = (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `#${id}`,
      ) as HTMLButtonElement;
    return { fixture, q };
  }

  it('is a type="button" pill unless the host sets a type', () => {
    const { q } = setup();
    expect(q('chip').getAttribute('type')).toBe('button');
    expect(q('typed').getAttribute('type')).toBe('submit');
    expect(q('chip').classList).toContain('rounded-pill');
  });

  it('exposes aria-pressed that follows the input', () => {
    const { fixture, q } = setup();
    expect(q('chip').getAttribute('aria-pressed')).toBe('false');
    expect(q('chip').classList).toContain('bg-white');
    fixture.componentInstance.on.set(true);
    fixture.detectChanges();
    expect(q('chip').getAttribute('aria-pressed')).toBe('true');
    expect(q('chip').classList).toContain('bg-primary');
    expect(q('chip').classList).toContain('text-white');
    expect(q('chip').classList).not.toContain('bg-white');
  });

  it('stays a native button, so keyboard activation fires (click)', () => {
    const { fixture, q } = setup();
    expect(q('chip').tagName).toBe('BUTTON');
    q('chip').click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
