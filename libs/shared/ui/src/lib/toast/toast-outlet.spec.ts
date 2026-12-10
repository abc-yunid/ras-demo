import { Dialog } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastOutlet } from './toast-outlet';
import { ToastService } from './toast-service';

@Component({
  imports: [ToastOutlet],
  template: `<ras-toast-outlet />`,
})
class Host {}

@Component({ template: `<button>ok</button>` })
class Content {}

/** jsdom has no popover API; record the calls instead. */
const calls: string[] = [];
const proto = HTMLElement.prototype as unknown as Record<string, unknown>;

const region = () =>
  document.querySelector('[aria-live]') as HTMLElement | null;

describe('ToastOutlet', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    calls.length = 0;
    proto['showPopover'] = function (this: HTMLElement) {
      calls.push(`show:${this.getAttribute('aria-live') ?? 'other'}`);
    };
    proto['hidePopover'] = function (this: HTMLElement) {
      calls.push(`hide:${this.getAttribute('aria-live') ?? 'other'}`);
    };
  });
  afterEach(() => {
    vi.useRealTimers();
    delete proto['showPopover'];
    delete proto['hidePopover'];
    document.body.innerHTML = '';
  });

  it('has a polite live region before any toast arrives', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(region()?.getAttribute('aria-live')).toBe('polite');
    expect(region()?.children.length).toBe(0);
  });

  it('renders toasts inside the region, with the attention tone', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const service = TestBed.inject(ToastService);
    service.show('Reply sent in the portal.');
    service.show('Update: RA-10479 needs your reply.', 'attention');
    fixture.detectChanges();
    const items = Array.from(region()?.children ?? []) as HTMLElement[];
    expect(items.map((i) => i.textContent?.trim())).toEqual([
      'Reply sent in the portal.',
      'Update: RA-10479 needs your reply.',
    ]);
    expect(items[0].classList).toContain('border-brand-cyan');
    expect(items[0].classList).toContain('rounded-sm');
    expect(items[1].classList).toContain('border-attention');
    expect(items[1].classList).not.toContain('border-brand-cyan');
  });

  // CDK Dialog sets aria-hidden on every <body> child but the overlay, bar
  // live regions and popovers, and a drawer sits in the top layer.
  it('lives as a <body> child popover, so a dialog neither hides nor covers it', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = region() as HTMLElement;
    expect(el.parentElement).toBe(document.body);
    expect(el.getAttribute('popover')).toBe('manual');
    expect(calls).toEqual(['show:polite']);

    calls.length = 0;
    TestBed.inject(Dialog).open(Content);
    expect(calls.at(-2)).toBe('hide:polite');
    expect(calls.at(-1)).toBe('show:polite');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });

  it('takes the region out of <body> when destroyed', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    fixture.destroy();
    expect(region()).toBeNull();
  });
});
