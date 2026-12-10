import { TestBed } from '@angular/core/testing';
import { TOAST_MS, ToastService } from './toast-service';

describe('ToastService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows a toast and removes it after 4.5s', () => {
    const toasts = TestBed.inject(ToastService);
    expect(TOAST_MS).toBe(4500);
    toasts.show('RA-10461 flagged for prioritization');
    expect(toasts.toasts().map((t) => t.text)).toEqual([
      'RA-10461 flagged for prioritization',
    ]);
    expect(toasts.toasts()[0].tone).toBe('default');
    vi.advanceTimersByTime(4499);
    expect(toasts.toasts().length).toBe(1);
    vi.advanceTimersByTime(1);
    expect(toasts.toasts().length).toBe(0);
  });

  it('removes two toasts independently', () => {
    const toasts = TestBed.inject(ToastService);
    toasts.show('first');
    vi.advanceTimersByTime(1000);
    toasts.show('second', 'attention');
    expect(toasts.toasts().map((t) => t.text)).toEqual(['first', 'second']);
    vi.advanceTimersByTime(3500);
    expect(toasts.toasts().map((t) => t.text)).toEqual(['second']);
    expect(toasts.toasts()[0].tone).toBe('attention');
    vi.advanceTimersByTime(1000);
    expect(toasts.toasts()).toEqual([]);
  });

  it('gives each toast a distinct id', () => {
    const toasts = TestBed.inject(ToastService);
    toasts.show('same');
    toasts.show('same');
    const [a, b] = toasts.toasts();
    expect(a.id).not.toBe(b.id);
  });
});
