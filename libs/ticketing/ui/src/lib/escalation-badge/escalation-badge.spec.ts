import { TestBed } from '@angular/core/testing';
import { Escalation, Ticket } from '@ras/ticketing/domain';
import { EscalationBadge } from './escalation-badge';

const NOW = Date.UTC(2026, 11, 10, 12);

function ticket(over: Partial<Ticket> = {}): Ticket {
  return {
    id: 'RA-1',
    esco: 'Harbor Light Energy',
    type: 'Dispute',
    cat: 'Billing dispute',
    opco: 'CECONY',
    acct: '',
    subject: 'Subject',
    escoPrio: 'High',
    coPrio: 'High',
    prioReason: '',
    status: 'In progress',
    created: NOW,
    assignee: '',
    flagged: false,
    messages: [],
    ...over,
  };
}

const rec = (state: Escalation['state']): Escalation => ({
  state,
  source: 'auto',
  at: NOW,
});

function render(t: Ticket): HTMLElement | null {
  const fixture = TestBed.createComponent(EscalationBadge);
  fixture.componentRef.setInput('ticket', t);
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).querySelector('[rasBadge]');
}

describe('EscalationBadge', () => {
  it('the host takes no box, so an empty badge adds no gap', () => {
    const fixture = TestBed.createComponent(EscalationBadge);
    fixture.componentRef.setInput('ticket', ticket());
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).classList).toContain(
      'contents',
    );
  });

  it('renders nothing without an active escalation on an open ticket', () => {
    expect(render(ticket())).toBeNull();
    expect(render(ticket({ escalation: rec('deescalated') }))).toBeNull();
    expect(
      render(ticket({ status: 'Resolved', escalation: rec('escalated') })),
    ).toBeNull();
  });

  it('escalated: "▲ Escalated" in the error tone', () => {
    const el = render(ticket({ escalation: rec('escalated') }));
    expect(el?.textContent?.trim()).toBe('▲ Escalated');
    expect(el?.classList).toContain('text-error');
    expect(el?.classList).toContain('border-error');
  });

  it('acknowledged: "▲ Escalated · acknowledged" in the neutral tone', () => {
    const el = render(ticket({ escalation: rec('acknowledged') }));
    expect(el?.textContent?.trim()).toBe('▲ Escalated · acknowledged');
    expect(el?.classList).toContain('bg-gray-100');
    expect(el?.classList).toContain('text-ink-muted');
  });
});
