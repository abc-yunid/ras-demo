import { Ticket } from './model';
import {
  bucketStats,
  companyTiles,
  escoTiles,
  filterRows,
  navCounts,
  nextSort,
  sortTickets,
  visible,
} from './views';
import { daysAgo, makeTicket, NOW } from './testing';

/** Four tickets covering mine/others, open/closed, flagged, overdue, buckets. */
function fixture(): Ticket[] {
  return [
    makeTicket({
      id: 'RA-10482',
      subject: 'Supply charge billed at utility rate',
      status: 'Awaiting ESCO',
      escoPrio: 'High',
      coPrio: 'High',
      created: daysAgo(4),
      assignee: 'person:Priya Natarajan',
      flagged: true,
    }),
    makeTicket({
      id: 'RA-10479',
      subject: 'Interval data request',
      cat: 'Usage and interval data',
      opco: 'O&R',
      status: 'In progress',
      created: daysAgo(6),
      assignee: 'group:Meter Data Services',
    }),
    makeTicket({
      id: 'RA-10471',
      subject: 'POR discount applied twice',
      status: 'Resolved',
      created: daysAgo(12),
      assignee: 'group:Billing Operations',
    }),
    makeTicket({
      id: 'RA-10461',
      esco: 'Metro Supply Co.',
      subject: 'Marketer invoice total',
      cat: 'Portal access',
      opco: 'O&R',
      status: 'New',
      escoPrio: 'Urgent',
      coPrio: 'Medium',
      created: daysAgo(17),
      flagged: false,
    }),
  ];
}
const ids = (rows: readonly Ticket[]) => rows.map((t) => t.id);

/** One ticket per escalation case: active, acknowledged, de-escalated, resolved, none. */
function escalatedFixture(): Ticket[] {
  const at = NOW;
  return [
    makeTicket({
      id: 'E-1',
      escalation: { state: 'escalated', source: 'auto', at },
    }),
    makeTicket({
      id: 'E-2',
      escalation: { state: 'acknowledged', source: 'esco', at },
    }),
    makeTicket({
      id: 'E-3',
      escalation: { state: 'deescalated', source: 'auto', at },
    }),
    makeTicket({
      id: 'E-4',
      status: 'Resolved',
      escalation: { state: 'escalated', source: 'auto', at },
    }),
    makeTicket({ id: 'E-5' }),
  ];
}

describe('visible', () => {
  it('ESCO sees only Harbor Light; Company sees all', () => {
    const all = fixture();
    expect(ids(visible(all, { role: 'esco', opco: 'ALL', q: '' }))).toEqual([
      'RA-10482',
      'RA-10479',
      'RA-10471',
    ]);
    expect(visible(all, { role: 'company', opco: 'ALL', q: '' }).length).toBe(
      4,
    );
  });

  it('filters by opco', () => {
    expect(
      ids(visible(fixture(), { role: 'company', opco: 'O&R', q: '' })),
    ).toEqual(['RA-10479', 'RA-10461']);
  });

  it('searches id, subject, esco and category case-insensitively', () => {
    const v = (q: string) =>
      ids(visible(fixture(), { role: 'company', opco: 'ALL', q }));
    expect(v('ra-10479')).toEqual(['RA-10479']);
    expect(v('metro')).toEqual(['RA-10461']);
    expect(v('PORTAL ACCESS')).toEqual(['RA-10461']);
    expect(v('discount')).toEqual(['RA-10471']);
  });
});

describe('filterRows', () => {
  const f = (
    role: 'esco' | 'company',
    filter: Parameters<typeof filterRows>[1]['filter'],
    bucket: 1 | 2 | 3 | 4 | null = null,
  ) => ids(filterRows(fixture(), { role, filter, bucket }, NOW));

  it('ESCO filters', () => {
    expect(f('esco', 'all')).toEqual([
      'RA-10482',
      'RA-10479',
      'RA-10471',
      'RA-10461',
    ]);
    expect(f('esco', 'action')).toEqual(['RA-10482', 'RA-10461']);
    expect(f('esco', 'resolved')).toEqual(['RA-10471']);
    expect(f('esco', 'urgent')).toEqual(['RA-10482', 'RA-10461']);
  });

  it('Company filters exclude closed tickets except on All', () => {
    expect(f('company', 'all')).toContain('RA-10471');
    expect(f('company', 'flagged')).toEqual(['RA-10482']);
    expect(f('company', 'unassigned')).toEqual(['RA-10461']);
    expect(f('company', 'overdue')).toEqual(['RA-10482', 'RA-10461']);
  });

  it('ESCO escalated filter and tile keep open escalated and acknowledged tickets', () => {
    const rows = escalatedFixture();
    expect(
      ids(
        filterRows(
          rows,
          { role: 'esco', filter: 'escalated', bucket: null },
          NOW,
        ),
      ),
    ).toEqual(['E-1', 'E-2']);
    expect(escoTiles(rows).escalated).toBe(2);
  });

  it('an Urgent ticket awaiting the ESCO is counted once', () => {
    const rows = [makeTicket({ status: 'Awaiting ESCO', escoPrio: 'Urgent' })];
    expect(escoTiles(rows).action).toBe(1);
    expect(navCounts(rows, NOW).action).toBe(1);
  });

  it('Company escalated filter keeps open escalated and acknowledged tickets', () => {
    const rows = escalatedFixture();
    expect(
      ids(
        filterRows(
          rows,
          { role: 'company', filter: 'escalated', bucket: null },
          NOW,
        ),
      ),
    ).toEqual(['E-1', 'E-2']);
    expect(companyTiles(rows, NOW).escalated).toBe(2);
  });

  it('a bucket keeps only open tickets in it', () => {
    expect(f('company', 'all', 4)).toEqual(['RA-10461']);
    expect(f('company', 'all', 3)).toEqual([]); // RA-10471 is 12d but resolved
    expect(f('company', 'all', 2)).toEqual(['RA-10482', 'RA-10479']);
  });
});

describe('sorting', () => {
  const s = (key: Parameters<typeof sortTickets>[1]['key'], dir: 1 | -1) =>
    ids(sortTickets(fixture(), { key, dir }, NOW));

  it('does not mutate its input', () => {
    const rows = fixture();
    sortTickets(rows, { key: 'id', dir: 1 }, NOW);
    expect(ids(rows)[0]).toBe('RA-10482');
  });

  it('age', () => {
    expect(s('age', -1)).toEqual([
      'RA-10461',
      'RA-10471',
      'RA-10479',
      'RA-10482',
    ]);
    expect(s('age', 1)).toEqual([
      'RA-10482',
      'RA-10479',
      'RA-10471',
      'RA-10461',
    ]);
  });

  it('priorities rank Urgent highest when descending', () => {
    expect(s('escoPrio', -1)).toEqual([
      'RA-10461',
      'RA-10482',
      'RA-10479',
      'RA-10471',
    ]);
    expect(s('escoPrio', 1)[3]).toBe('RA-10461');
    expect(s('coPrio', -1)[0]).toBe('RA-10482');
    expect(s('coPrio', 1)[3]).toBe('RA-10482');
  });

  it('status follows STATUSES order', () => {
    expect(s('status', 1)).toEqual([
      'RA-10461',
      'RA-10479',
      'RA-10482',
      'RA-10471',
    ]);
    expect(s('status', -1)).toEqual([
      'RA-10471',
      'RA-10482',
      'RA-10479',
      'RA-10461',
    ]);
  });

  it('updated uses the last message', () => {
    expect(s('updated', -1)[0]).toBe('RA-10482');
    expect(s('updated', 1)[0]).toBe('RA-10461');
  });

  it('flag puts flagged first when descending', () => {
    expect(s('flag', -1)[0]).toBe('RA-10482');
    expect(s('flag', 1)[3]).toBe('RA-10482');
  });

  it('strings compare for id, subject and assignee', () => {
    expect(s('id', 1)).toEqual([
      'RA-10461',
      'RA-10471',
      'RA-10479',
      'RA-10482',
    ]);
    expect(s('id', -1)[0]).toBe('RA-10482');
    expect(s('subject', 1)[0]).toBe('RA-10479');
    expect(s('subject', -1)[0]).toBe('RA-10482');
    expect(s('assignee', 1)[0]).toBe('RA-10461'); // '' first
    expect(s('assignee', -1)[0]).toBe('RA-10482'); // person:… last
  });

  it('nextSort flips the same key and starts a new key descending', () => {
    expect(nextSort({ key: 'age', dir: -1 }, 'age')).toEqual({
      key: 'age',
      dir: 1,
    });
    expect(nextSort({ key: 'age', dir: 1 }, 'age')).toEqual({
      key: 'age',
      dir: -1,
    });
    expect(nextSort({ key: 'age', dir: 1 }, 'id')).toEqual({
      key: 'id',
      dir: -1,
    });
  });
});

describe('counts', () => {
  it('navCounts', () => {
    expect(navCounts(fixture(), NOW)).toEqual({
      open: 3,
      action: 2,
      flaggedOpen: 1,
      overdue: 2,
    });
  });

  it('escoTiles', () => {
    expect(escoTiles(fixture())).toEqual({
      open: 3,
      escalated: 0,
      action: 2,
      resolved: 1,
      urgent: 2,
    });
  });

  it('companyTiles count over open tickets', () => {
    expect(companyTiles(fixture(), NOW)).toEqual({
      open: 3,
      overdue: 2,
      flagged: 1,
      escalated: 0,
      unassigned: 1,
    });
  });

  it('bucketStats over open tickets with proportional widths', () => {
    expect(bucketStats(fixture(), NOW)).toEqual([
      { bucket: 1, label: '0–2 days', count: 0, overdue: 0, pct: 0 },
      { bucket: 2, label: '3–7 days', count: 2, overdue: 1, pct: 100 },
      { bucket: 3, label: '8–14 days', count: 0, overdue: 0, pct: 0 },
      { bucket: 4, label: '15+ days', count: 1, overdue: 1, pct: 50 },
    ]);
  });

  it('bucketStats with no open tickets divides by 1', () => {
    expect(bucketStats([], NOW).every((b) => b.pct === 0)).toBe(true);
  });
});
