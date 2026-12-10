import { DAY_MS, ME_ESCO, Ticket } from './model';

/** Fixed clock for specs: 2026-12-10 12:00 UTC. */
export const NOW = Date.UTC(2026, 11, 10, 12);
export const HOUR_MS = 3_600_000;

/** A ticket for specs: open, Medium, mine, created 1 day ago, with one message. */
export function makeTicket(over: Partial<Ticket> = {}): Ticket {
  const created = over.created ?? NOW - DAY_MS;
  return {
    id: 'RA-1',
    esco: ME_ESCO,
    type: 'Dispute',
    cat: 'Billing dispute',
    opco: 'CECONY',
    acct: '29018834500012',
    subject: 'Subject',
    escoPrio: 'Medium',
    coPrio: 'Medium',
    prioReason: '',
    status: 'In progress',
    created,
    assignee: '',
    flagged: false,
    messages: [
      {
        role: 'esco',
        who: 'Dana Reyes',
        channel: 'portal',
        at: created,
        text: 'Hello',
        internal: false,
      },
    ],
    ...over,
  };
}

export const daysAgo = (d: number) => NOW - d * DAY_MS;
