import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button rasButton id="default">Pay bill</button>
    <button rasButton size="sm" id="sm">Send</button>
    <button rasButton="secondary" size="sm" id="secsm">Reopen</button>
    <a rasButton="link" size="sm" id="linksm" href="/x">Show</a>
    <button rasButton="secondary" id="secondary">Cancel</button>
    <a rasButton="link" id="link" href="/help">Help</a>
    <a rasButton id="off" href="#pay" aria-disabled="true" (click)="onClick()"
      >Pay</a
    >
    <a
      rasButton
      id="bound"
      href="#pay"
      [attr.aria-disabled]="disabled()"
      (click)="onClick()"
      >Pay</a
    >
    <a rasButton id="kept" href="/pay" tabindex="0">Pay</a>
    <button rasButton id="rove" type="button" [tabIndex]="roving()">Tab</button>
    <a
      rasButton
      id="rovelink"
      href="#x"
      [attr.tabindex]="roving()"
      [attr.aria-disabled]="disabled()"
      >X</a
    >
    <a
      rasButton
      id="rovein"
      href="#x"
      [tabindex]="roving()"
      [attr.aria-disabled]="disabled()"
      >X</a
    >
    <button rasButton id="rovebtn" type="button" [tabindex]="roving()">
      Tab
    </button>
    <button
      rasButton
      id="offbtn"
      type="button"
      aria-disabled="true"
      (click)="onClick()"
    >
      Go
    </button>
  `,
})
class Host {
  clicks = 0;
  readonly disabled = signal(true);
  readonly roving = signal(-1);
  onClick() {
    this.clicks++;
  }
}

describe('Button', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<Host>>;
  function render() {
    fixture = TestBed.createComponent(Host);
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

  describe('size', () => {
    it('defaults to md', () => {
      const el = render()('default');
      expect(el.classList).toContain('min-h-12.5');
      expect(el.classList).toContain('text-base');
    });

    it('swaps to the compact sm size on primary and secondary', () => {
      const q = render();
      for (const id of ['sm', 'secsm']) {
        expect(q(id).classList).toContain('min-h-9');
        expect(q(id).classList).toContain('px-4');
        expect(q(id).classList).toContain('text-sm');
        expect(q(id).classList).not.toContain('min-h-12.5');
        expect(q(id).classList).not.toContain('text-base');
      }
      expect(q('secsm').classList).toContain('bg-white');
    });

    it('only shrinks the text of a link', () => {
      const el = render()('linksm');
      expect(el.classList).toContain('text-sm');
      expect(el.classList).not.toContain('min-h-9');
    });
  });

  it('applies the secondary and link variants', () => {
    const q = render();
    expect(q('secondary').classList).toContain('bg-white');
    expect(q('secondary').classList).toContain('border-primary');
    expect(q('link').classList).toContain('underline');
    expect(q('link').classList).not.toContain('rounded-pill');
  });

  it('keeps the secondary label at AA contrast on hover', () => {
    // primary on gray-50 is 4.31:1; primary-dark on gray-50 is 6.61:1.
    expect(render()('secondary').classList).toContain(
      'hover:text-primary-dark',
    );
  });

  describe('aria-disabled', () => {
    function click(el: HTMLElement) {
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
      el.dispatchEvent(ev);
      return ev;
    }

    it('takes a disabled link out of the tab order', () => {
      expect(render()('off').getAttribute('tabindex')).toBe('-1');
    });

    it('blocks activation of a disabled link and its click handlers', () => {
      const ev = click(render()('off'));
      expect(ev.defaultPrevented).toBe(true);
      expect(fixture.componentInstance.clicks).toBe(0);
    });

    it('blocks activation of a disabled button', () => {
      click(render()('offbtn'));
      expect(fixture.componentInstance.clicks).toBe(0);
    });

    it('follows a bound aria-disabled both ways', () => {
      const el = render()('bound');
      expect(el.getAttribute('tabindex')).toBe('-1');
      fixture.componentInstance.disabled.set(false);
      fixture.detectChanges();
      expect(el.hasAttribute('tabindex')).toBe(false);
      const ev = click(el);
      expect(ev.defaultPrevented).toBe(false);
      expect(fixture.componentInstance.clicks).toBe(1);
    });

    it('leaves a consumer-bound tabindex alone', () => {
      const q = render();
      expect(q('rove').getAttribute('tabindex')).toBe('-1');
      fixture.componentInstance.roving.set(0);
      fixture.detectChanges();
      expect(q('rove').getAttribute('tabindex')).toBe('0');
    });

    it('restores a bound tabindex on a link when it is re-enabled', () => {
      const q = render();
      fixture.componentInstance.roving.set(0);
      fixture.detectChanges();
      expect(q('rovelink').getAttribute('tabindex')).toBe('-1');
      fixture.componentInstance.disabled.set(false);
      fixture.detectChanges();
      expect(q('rovelink').getAttribute('tabindex')).toBe('0');
    });

    it('re-enables a link at the tabindex bound while it was disabled', () => {
      const q = render();
      fixture.componentInstance.roving.set(0);
      fixture.detectChanges();
      expect(q('rovein').getAttribute('tabindex')).toBe('-1');
      fixture.componentInstance.roving.set(-1);
      fixture.detectChanges();
      fixture.componentInstance.disabled.set(false);
      fixture.detectChanges();
      expect(q('rovein').getAttribute('tabindex')).toBe('-1');
      fixture.componentInstance.roving.set(0);
      fixture.detectChanges();
      expect(q('rovein').getAttribute('tabindex')).toBe('0');
    });

    it('writes a bound [tabindex] through on a button', () => {
      const q = render();
      expect(q('rovebtn').getAttribute('tabindex')).toBe('-1');
      fixture.componentInstance.roving.set(0);
      fixture.detectChanges();
      expect(q('rovebtn').getAttribute('tabindex')).toBe('0');
    });

    it("keeps an enabled link's own tabindex", () => {
      expect(render()('kept').getAttribute('tabindex')).toBe('0');
    });
  });
});
