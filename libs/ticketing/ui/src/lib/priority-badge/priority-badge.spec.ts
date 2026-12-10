import { TestBed } from '@angular/core/testing';
import { Priority } from '@ras/ticketing/domain';
import { PriorityBadge } from './priority-badge';

function render(priority: Priority, prefix?: string): HTMLElement {
  const fixture = TestBed.createComponent(PriorityBadge);
  fixture.componentRef.setInput('priority', priority);
  if (prefix !== undefined) fixture.componentRef.setInput('prefix', prefix);
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).querySelector(
    'span',
  ) as HTMLElement;
}

describe('PriorityBadge', () => {
  it.each([
    ['Urgent', 'text-error'],
    ['High', 'bg-attention-50'],
    ['Medium', 'bg-primary-50'],
    ['Low', 'bg-gray-100'],
  ] as const)('%s maps to %s, square', (priority, cls) => {
    const el = render(priority);
    expect(el.classList).toContain(cls);
    expect(el.classList).toContain('rounded-sm');
    expect(el.classList).not.toContain('before:bg-current');
    expect(el.textContent?.trim()).toBe(priority);
  });

  it('prefixes the label', () => {
    expect(render('High', 'Company priority: ').textContent?.trim()).toBe(
      'Company priority: High',
    );
  });
});
