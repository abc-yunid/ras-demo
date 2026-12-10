import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastOutlet } from './toast-outlet';
import { ToastService } from './toast-service';

@Component({
  imports: [ToastOutlet],
  template: `<ras-toast-outlet />`,
})
class Host {}

describe('ToastOutlet', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('has a polite live region before any toast arrives', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const region = (fixture.nativeElement as HTMLElement).querySelector(
      '[aria-live]',
    );
    expect(region?.getAttribute('aria-live')).toBe('polite');
    expect(region?.children.length).toBe(0);
  });

  it('renders toasts inside the region, with the attention tone', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const service = TestBed.inject(ToastService);
    service.show('Reply sent in the portal.');
    service.show('Update: RA-10479 needs your reply.', 'attention');
    fixture.detectChanges();
    const region = (fixture.nativeElement as HTMLElement).querySelector(
      '[aria-live]',
    ) as HTMLElement;
    const items = Array.from(region.children) as HTMLElement[];
    expect(items.map((i) => i.textContent?.trim())).toEqual([
      'Reply sent in the portal.',
      'Update: RA-10479 needs your reply.',
    ]);
    expect(items[0].classList).toContain('border-brand-cyan');
    expect(items[0].classList).toContain('rounded-sm');
    expect(items[1].classList).toContain('border-attention');
    expect(items[1].classList).not.toContain('border-brand-cyan');
  });
});
