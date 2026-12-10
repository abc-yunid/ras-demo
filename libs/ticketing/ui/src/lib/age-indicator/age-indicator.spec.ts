import { TestBed } from '@angular/core/testing';
import { AgeIndicator } from './age-indicator';

function render(inputs: Record<string, unknown>): HTMLElement {
  const fixture = TestBed.createComponent(AgeIndicator);
  for (const [k, v] of Object.entries(inputs))
    fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AgeIndicator', () => {
  it('is bold ink by default, without a sub-line', () => {
    const el = render({ label: '4d' });
    const label = el.querySelector('[data-part="label"]') as HTMLElement;
    expect(label.textContent?.trim()).toBe('4d');
    expect(label.classList).toContain('font-bold');
    expect(label.classList).toContain('text-ink');
    expect(el.querySelector('[data-part="sub"]')).toBeNull();
  });

  it('is error when overdue, attention-ink when near, with the sub-line', () => {
    const over = render({ label: '17d', overdue: true, sub: 'Past 7d target' });
    expect(over.querySelector('[data-part="label"]')?.classList).toContain(
      'text-error',
    );
    const sub = over.querySelector('[data-part="sub"]') as HTMLElement;
    expect(sub.textContent?.trim()).toBe('Past 7d target');
    expect(sub.classList).toContain('text-xs');
    const near = render({ label: '6d', near: true });
    expect(near.querySelector('[data-part="label"]')?.classList).toContain(
      'text-attention-ink',
    );
  });
});
