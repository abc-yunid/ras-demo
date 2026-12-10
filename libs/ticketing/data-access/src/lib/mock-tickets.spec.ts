import { DAY_MS } from '@ras/ticketing/domain';
import { buildMockTickets } from './mock-tickets';

const NOW = Date.UTC(2026, 11, 10, 12);
const HOUR = 3_600_000;

describe('buildMockTickets', () => {
  const tickets = buildMockTickets(NOW);
  const byId = (id: string) => {
    const t = tickets.find((x) => x.id === id);
    if (!t) throw new Error(`missing ${id}`);
    return t;
  };

  it('builds the twelve prototype tickets in order', () => {
    expect(tickets.map((t) => t.id)).toEqual([
      'RA-10482',
      'RA-10479',
      'RA-10471',
      'RA-10488',
      'RA-10466',
      'RA-10461',
      'RA-10474',
      'RA-10476',
      'RA-10485',
      'RA-10452',
      'RA-10487',
      'RA-10458',
    ]);
  });

  it('keeps every message of RA-10482, with ago(4, -1) an hour after ago(4)', () => {
    const t = byId('RA-10482');
    expect(t.messages.length).toBe(3);
    expect(t.messages[1]).toEqual({
      role: 'system',
      who: 'System',
      channel: 'system',
      at: NOW - 4 * DAY_MS + HOUR,
      text: 'Assigned to Priya Natarajan (Retail Choice – Billing).',
      internal: false,
    });
    expect(t.messages[2].channel).toBe('email');
    expect(t.created).toBe(NOW - 4 * DAY_MS);
    expect(t.acct).toBe('29018834500012');
  });

  it('keeps the differing priorities on RA-10474', () => {
    const t = byId('RA-10474');
    expect(t.escoPrio).toBe('High');
    expect(t.coPrio).toBe('Medium');
  });

  it('RA-10488 is five hours old with no account', () => {
    const t = byId('RA-10488');
    expect(t.created).toBe(NOW - 5 * HOUR);
    expect(t.acct).toBe('');
    expect(t.assignee).toBe('');
  });

  it('flags exactly four tickets', () => {
    expect(
      tickets
        .filter((t) => t.flagged)
        .map((t) => t.id)
        .sort(),
    ).toEqual(['RA-10458', 'RA-10466', 'RA-10482', 'RA-10485']);
  });

  it('starts every ticket with an empty priority reason', () => {
    expect(tickets.every((t) => t.prioReason === '')).toBe(true);
    expect(tickets.every((t) => t.messages.every((m) => !m.internal))).toBe(
      true,
    );
  });

  it('returns fresh objects on each call', () => {
    const again = buildMockTickets(NOW);
    expect(again[0]).not.toBe(tickets[0]);
    expect(again[0]).toEqual(tickets[0]);
  });
});
