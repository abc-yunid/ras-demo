import { TestBed } from '@angular/core/testing';
import { Status } from '@ras/ticketing/domain';
import { TicketStatusBadge } from './ticket-status-badge';

function render(status: Status): HTMLElement {
  const fixture = TestBed.createComponent(TicketStatusBadge);
  fixture.componentRef.setInput('status', status);
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).querySelector(
    'span',
  ) as HTMLElement;
}

describe('TicketStatusBadge', () => {
  it.each([
    ['New', 'bg-primary-50'],
    ['In progress', 'bg-primary-100'],
    ['Awaiting ESCO', 'bg-attention-50'],
    ['Resolved', 'border-success'],
    ['Closed', 'bg-gray-100'],
  ] as const)('%s maps to %s, with a dot and the label', (status, cls) => {
    const el = render(status);
    expect(el.classList).toContain(cls);
    expect(el.classList).toContain('before:bg-current');
    expect(el.classList).toContain('rounded-pill');
    expect(el.textContent?.trim()).toBe(status);
  });
});
