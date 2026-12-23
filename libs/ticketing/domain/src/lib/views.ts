import {
  Bucket,
  BUCKET_LABELS,
  Filter,
  ME_ESCO,
  OpcoFilter,
  Priority,
  Role,
  Sort,
  SortKey,
  STATUSES,
  Ticket,
} from './model';
import {
  ageDays,
  bucketOf,
  isEscalated,
  isOpen,
  isOverdue,
  lastUpdate,
  needsEscoAction,
} from './rules';

export interface Visibility {
  role: Role;
  opco: OpcoFilter;
  q: string;
}

/** What the role may see, narrowed by operating company and search. */
export function visible(
  tickets: readonly Ticket[],
  { role, opco, q }: Visibility,
): Ticket[] {
  const query = q.toLowerCase();
  return tickets.filter((t) => {
    if (role === 'esco' && t.esco !== ME_ESCO) return false;
    if (opco !== 'ALL' && t.opco !== opco) return false;
    if (
      query &&
      !`${t.id} ${t.subject} ${t.esco} ${t.cat}`.toLowerCase().includes(query)
    )
      return false;
    return true;
  });
}

const highOrUrgent = (p: Priority) => p === 'High' || p === 'Urgent';

export interface RowFilter {
  role: Role;
  filter: Filter;
  bucket: Bucket | null;
}

/** The rows a list view shows for the current filter chip, tile and bucket. */
export function filterRows(
  rows: readonly Ticket[],
  { role, filter, bucket }: RowFilter,
  now: number,
): Ticket[] {
  if (role === 'esco') {
    return rows.filter((t) => {
      if (filter === 'action') return needsEscoAction(t);
      if (filter === 'escalated') return isEscalated(t);
      if (filter === 'resolved') return !isOpen(t);
      if (filter === 'urgent') return isOpen(t) && highOrUrgent(t.escoPrio);
      return true;
    });
  }
  return rows
    .filter((t) => {
      if (filter !== 'all' && !isOpen(t)) return false;
      if (filter === 'flagged') return t.flagged && isOpen(t);
      if (filter === 'unassigned') return !t.assignee && isOpen(t);
      if (filter === 'overdue') return isOverdue(t, now);
      if (filter === 'escalated') return isEscalated(t);
      return true;
    })
    .filter((t) => (bucket ? isOpen(t) && bucketOf(t, now) === bucket : true));
}

const RANK: Readonly<Record<Priority, number>> = {
  Urgent: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

function sortValue(t: Ticket, key: SortKey, now: number): number | string {
  switch (key) {
    case 'age':
      return ageDays(t, now);
    case 'coPrio':
    case 'escoPrio':
      return -RANK[t[key]];
    case 'status':
      return STATUSES.indexOf(t.status);
    case 'updated':
      return lastUpdate(t);
    case 'flag':
      return t.flagged ? 1 : 0;
    default:
      return String(t[key] ?? '');
  }
}

/** A sorted copy. Comparator as the prototype: `x < y ? -dir : x > y ? dir : 0`. */
export function sortTickets(
  rows: readonly Ticket[],
  { key, dir }: Sort,
  now: number,
): Ticket[] {
  return [...rows].sort((a, b) => {
    const x = sortValue(a, key, now);
    const y = sortValue(b, key, now);
    return x < y ? -dir : x > y ? dir : 0;
  });
}

/** Header click: the same key flips; a new key starts descending. */
export const nextSort = (sort: Sort, key: SortKey): Sort =>
  sort.key === key ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: -1 };

export interface NavCounts {
  open: number;
  action: number;
  flaggedOpen: number;
  overdue: number;
}

export function navCounts(rows: readonly Ticket[], now: number): NavCounts {
  return {
    open: rows.filter(isOpen).length,
    action: rows.filter(needsEscoAction).length,
    flaggedOpen: rows.filter((t) => t.flagged && isOpen(t)).length,
    overdue: rows.filter((t) => isOverdue(t, now)).length,
  };
}

export interface EscoTiles {
  open: number;
  escalated: number;
  action: number;
  resolved: number;
  urgent: number;
}

export function escoTiles(rows: readonly Ticket[]): EscoTiles {
  return {
    open: rows.filter(isOpen).length,
    escalated: rows.filter(isEscalated).length,
    action: rows.filter(needsEscoAction).length,
    resolved: rows.filter((t) => !isOpen(t)).length,
    urgent: rows.filter((t) => isOpen(t) && highOrUrgent(t.escoPrio)).length,
  };
}

export interface CompanyTiles {
  open: number;
  overdue: number;
  flagged: number;
  escalated: number;
  unassigned: number;
}

export function companyTiles(
  rows: readonly Ticket[],
  now: number,
): CompanyTiles {
  const open = rows.filter(isOpen);
  return {
    open: open.length,
    overdue: open.filter((t) => isOverdue(t, now)).length,
    flagged: open.filter((t) => t.flagged).length,
    escalated: open.filter(isEscalated).length,
    unassigned: open.filter((t) => !t.assignee).length,
  };
}

export interface BucketStat {
  bucket: Bucket;
  label: string;
  count: number;
  overdue: number;
  /** Fill width: count over the largest bucket (at least 1), as a whole percent. */
  pct: number;
}

const BUCKETS: readonly Bucket[] = [1, 2, 3, 4];

export function bucketStats(
  rows: readonly Ticket[],
  now: number,
): BucketStat[] {
  const open = rows.filter(isOpen);
  const counts = BUCKETS.map((b) => open.filter((t) => bucketOf(t, now) === b));
  const max = Math.max(1, ...counts.map((c) => c.length));
  return BUCKETS.map((bucket, i) => ({
    bucket,
    label: BUCKET_LABELS[bucket],
    count: counts[i].length,
    overdue: counts[i].filter((t) => isOverdue(t, now)).length,
    pct: Math.round((counts[i].length / max) * 100),
  }));
}
