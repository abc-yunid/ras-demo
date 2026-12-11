import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DAY_MS, Priority, Sort, SortKey, Ticket } from '@ras/ticketing/domain';
import { TicketColumn, TicketTable } from './ticket-table';

const NOW = Date.UTC(2026, 11, 10, 12);

function ticket(over: Partial<Ticket>): Ticket {
  return {
    id: 'RA-1',
    esco: 'Harbor Light Energy',
    type: 'Dispute',
    cat: 'Billing dispute',
    opco: 'CECONY',
    acct: '',
    subject: 'Subject',
    escoPrio: 'Medium',
    coPrio: 'Medium',
    prioReason: '',
    status: 'In progress',
    created: NOW - 2 * DAY_MS,
    assignee: '',
    flagged: false,
    messages: [
      {
        role: 'esco',
        who: 'Dana Reyes',
        channel: 'portal',
        at: NOW - 2 * DAY_MS,
        text: 'x',
        internal: false,
      },
    ],
    ...over,
  };
}

const ROWS: Ticket[] = [
  ticket({
    id: 'RA-10482',
    subject: 'Supply charge billed at utility rate',
    status: 'Awaiting ESCO',
    escoPrio: 'High',
    coPrio: 'High',
    created: NOW - 4 * DAY_MS,
    flagged: true,
    escalation: { state: 'escalated', source: 'auto', at: NOW },
  }),
  ticket({
    id: 'RA-10461',
    esco: 'Metro Supply Co.',
    subject: 'Marketer invoice total',
    cat: 'Invoice question',
    opco: 'O&R',
    status: 'New',
    escoPrio: 'High',
    coPrio: 'Medium',
    created: NOW - 17 * DAY_MS,
  }),
];

const ESCO: TicketColumn[] = [
  'id',
  'subject',
  'status',
  'escoPrio',
  'age',
  'updated',
];
const COMPANY: TicketColumn[] = [
  'flag',
  'id',
  'subjectEsco',
  'status',
  'coPrio',
  'assignee',
  'ageCompany',
];

@Component({
  imports: [TicketTable],
  template: `
    <ras-ticket-table
      [rows]="rows()"
      [columns]="columns()"
      [sort]="sort()"
      [now]="now"
      [actionRequired]="actionRequired()"
      (sortChange)="sorts.push($event)"
      (rowOpen)="opened.push($event)"
      (flagToggle)="flags.push($event)"
      (priorityChange)="priorities.push($event)"
      (assigneeChange)="assignees.push($event)"
    />
  `,
})
class Host {
  readonly rows = signal<Ticket[]>(ROWS);
  readonly columns = signal<TicketColumn[]>(ESCO);
  readonly sort = signal<Sort>({ key: 'age', dir: -1 });
  readonly actionRequired = signal(true);
  readonly now = NOW;
  sorts: SortKey[] = [];
  opened: string[] = [];
  flags: string[] = [];
  priorities: { id: string; priority: Priority }[] = [];
  assignees: { id: string; assignee: string }[] = [];
}

describe('TicketTable', () => {
  function setup(columns = ESCO) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.columns.set(columns);
    fixture.componentInstance.actionRequired.set(columns === ESCO);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const row = (id: string) =>
      el.querySelector(`tr[data-ticket-id="${id}"]`) as HTMLTableRowElement;
    const header = (label: string) =>
      Array.from(el.querySelectorAll('th')).find((th) =>
        th.textContent?.trim().startsWith(label),
      ) as HTMLTableCellElement;
    return { fixture, el, row, header, host: fixture.componentInstance };
  }

  it('keeps a row, and the focus inside it, when its ticket is replaced', () => {
    const { fixture, row, host } = setup(COMPANY);
    const before = row('RA-10461');
    const flag = before.querySelector('button') as HTMLButtonElement;
    flag.focus();
    host.rows.update((rs) =>
      rs.map((t) => (t.id === 'RA-10461' ? { ...t, flagged: true } : t)),
    );
    fixture.detectChanges();
    expect(row('RA-10461')).toBe(before);
    expect(document.activeElement).toBe(flag);
  });

  it('has a screen-reader caption and the ESCO headers', () => {
    const { el } = setup();
    const caption = el.querySelector('caption') as HTMLElement;
    expect(caption.textContent?.trim()).toBe('Tickets');
    expect(caption.classList).toContain('sr-only');
    expect(
      Array.from(el.querySelectorAll('th')).map((th) =>
        th.textContent?.replace(/[↑↓]/g, '').trim(),
      ),
    ).toEqual([
      'Ticket',
      'Subject',
      'Status',
      'My priority',
      'Age',
      'Last update',
    ]);
  });

  it('marks the sorted column and emits the clicked key', () => {
    const { header, host } = setup();
    const age = header('Age');
    expect(age.getAttribute('aria-sort')).toBe('descending');
    expect(age.textContent).toContain('↓');
    expect(header('Ticket').getAttribute('aria-sort')).toBe('none');
    (header('Ticket').querySelector('button') as HTMLButtonElement).click();
    (
      header('Last update').querySelector('button') as HTMLButtonElement
    ).click();
    expect(host.sorts).toEqual(['id', 'updated']);
  });

  it('shows ↑ and ascending for an ascending sort', () => {
    const { fixture, header } = setup();
    fixture.componentInstance.sort.set({ key: 'escoPrio', dir: 1 });
    fixture.detectChanges();
    expect(header('My priority').getAttribute('aria-sort')).toBe('ascending');
    expect(header('My priority').textContent).toContain('↑');
  });

  it('rows are focusable, labelled and open on click and Enter', () => {
    const { row, host } = setup();
    const r = row('RA-10482');
    expect(r.getAttribute('tabindex')).toBe('0');
    expect(r.getAttribute('aria-label')).toBe(
      'RA-10482, Supply charge billed at utility rate, Awaiting ESCO',
    );
    r.click();
    r.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(host.opened).toEqual(['RA-10482', 'RA-10482']);
  });

  it('Enter inside a cell control does not open the row', () => {
    const { row, host } = setup(COMPANY);
    const select = row('RA-10461').querySelector('select') as HTMLSelectElement;
    select.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(host.opened).toEqual([]);
  });

  it('ESCO rows: Awaiting gets the stripe and "Action required"; meta is type · cat · opco', () => {
    const { row } = setup();
    expect(row('RA-10482').classList).toContain(
      'shadow-[inset_4px_0_0_var(--color-attention)]',
    );
    expect(row('RA-10482').textContent).toContain('Action required');
    expect(row('RA-10461').classList).not.toContain(
      'shadow-[inset_4px_0_0_var(--color-attention)]',
    );
    expect(row('RA-10461').textContent).toContain(
      'Dispute · Invoice question · O&R',
    );
    expect(row('RA-10482').textContent).toContain('4d');
  });

  it('Company rows: interactive cells emit their own outputs, never rowOpen', () => {
    const { row, host } = setup(COMPANY);
    const r = row('RA-10461');
    (r.querySelector('ras-flag-toggle button') as HTMLButtonElement).click();
    const [prio, assignee] = Array.from(
      r.querySelectorAll('select'),
    ) as HTMLSelectElement[];
    prio.value = 'Urgent';
    prio.dispatchEvent(new Event('change', { bubbles: true }));
    assignee.value = 'group:EDI Support';
    assignee.dispatchEvent(new Event('change', { bubbles: true }));
    expect(host.flags).toEqual(['RA-10461']);
    expect(host.priorities).toEqual([{ id: 'RA-10461', priority: 'Urgent' }]);
    expect(host.assignees).toEqual([
      { id: 'RA-10461', assignee: 'group:EDI Support' },
    ]);
    expect(host.opened).toEqual([]);
    expect(prio.getAttribute('aria-label')).toBe('Priority for RA-10461');
    expect(assignee.getAttribute('aria-label')).toBe('Assignee for RA-10461');
  });

  it('Company rows: ESCO meta, "ESCO asked", no stripe, age target sub-line', () => {
    const { row } = setup(COMPANY);
    const r = row('RA-10461');
    expect(r.textContent).toContain(
      'Metro Supply Co. · Invoice question · O&R',
    );
    expect(r.textContent).toContain('ESCO asked: High');
    expect(row('RA-10482').textContent).not.toContain('ESCO asked');
    expect(r.textContent).toContain('Past 7d target');
    expect(row('RA-10482').textContent).toContain('Past 3d target');
    expect(row('RA-10482').classList).not.toContain(
      'shadow-[inset_4px_0_0_var(--color-attention)]',
    );
  });

  it('the status cell shows the escalation badge for escalated rows, both roles', () => {
    const esco = setup();
    const status = (id: string) =>
      esco.row(id).querySelectorAll('td')[2].textContent ?? '';
    expect(status('RA-10482')).toContain('▲ Escalated');
    expect(status('RA-10482')).toContain('Action required');
    expect(status('RA-10461')).not.toContain('Escalated');
    const company = setup(COMPANY);
    expect(company.row('RA-10482').textContent).toContain('▲ Escalated');
    expect(company.row('RA-10461').textContent).not.toContain('Escalated');
  });

  it('shows the empty message when no row matches', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.rows.set([]);
    fixture.detectChanges();
    expect(el.textContent).toContain('No tickets match these filters.');
  });
});
