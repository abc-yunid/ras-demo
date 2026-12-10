import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Ticket } from '@ras/ticketing/domain';
import { TicketFacts } from './ticket-facts';

const BASE: Ticket = {
  id: 'RA-10482',
  esco: 'Harbor Light Energy',
  type: 'Dispute',
  cat: 'Billing dispute',
  opco: 'CECONY',
  acct: '29018834500012',
  subject: 'S',
  escoPrio: 'High',
  coPrio: 'High',
  prioReason: '',
  status: 'Awaiting ESCO',
  created: Date.UTC(2026, 11, 6, 15),
  assignee: '',
  flagged: false,
  messages: [],
};

@Component({
  imports: [TicketFacts],
  template: `
    <ras-ticket-facts
      [ticket]="ticket()"
      [revealed]="revealed()"
      (toggleReveal)="toggles = toggles + 1"
      ><p id="extra">Handled by</p></ras-ticket-facts
    >
  `,
})
class Host {
  readonly ticket = signal<Ticket>(BASE);
  readonly revealed = signal(false);
  toggles = 0;
}

describe('TicketFacts', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el };
  }

  it('lists ESCO, operating company, account, category and opened', () => {
    const { el } = setup();
    const terms = Array.from(el.querySelectorAll('dt')).map((d) =>
      d.textContent?.trim(),
    );
    expect(terms).toEqual([
      'ESCO',
      'Operating company',
      'Account',
      'Category',
      'Opened',
    ]);
    expect(el.textContent).toContain('Harbor Light Energy');
    expect(el.textContent).toContain('Billing dispute');
    expect(el.querySelector('#extra')).not.toBeNull();
  });

  it('masks the account and toggles it with Show/Hide', () => {
    const { fixture, el } = setup();
    const mask = el.querySelector('[data-part="account"]') as HTMLElement;
    expect(mask.textContent?.trim()).toBe('•••• 0012');
    expect(mask.classList).toContain('font-mono');
    const button = el.querySelector('dd button') as HTMLButtonElement;
    expect(button.textContent?.trim()).toBe('Show');
    button.click();
    expect(fixture.componentInstance.toggles).toBe(1);
    fixture.componentInstance.revealed.set(true);
    fixture.detectChanges();
    expect(mask.textContent?.trim()).toBe('29018834500012');
    expect(button.textContent?.trim()).toBe('Hide');
  });

  it('shows a dash and no button without an account', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.ticket.set({ ...BASE, acct: '' });
    fixture.detectChanges();
    expect(el.querySelector('[data-part="account"]')?.textContent?.trim()).toBe(
      '—',
    );
    expect(el.querySelector('dd button')).toBeNull();
  });
});
