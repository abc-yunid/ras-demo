import { Bucket, DAY_MS, ESCALATION_GROUP, SLA_DAYS, Ticket } from './model';

export const isOpen = (t: Ticket): boolean =>
  t.status !== 'Resolved' && t.status !== 'Closed';

export const needsEsco = (t: Ticket): boolean => t.status === 'Awaiting ESCO';

/** Counts under "Needs my reply": awaiting the ESCO, or open and Urgent to them. */
export const needsEscoAction = (t: Ticket): boolean =>
  needsEsco(t) || (isOpen(t) && t.escoPrio === 'Urgent');

export const ageDays = (t: Ticket, now: number): number =>
  (now - t.created) / DAY_MS;

/** Under a day: whole hours, at least 1h. Otherwise whole days, floored. */
export function ageLabel(t: Ticket, now: number): string {
  const d = ageDays(t, now);
  return d < 1 ? `${Math.max(1, Math.round(d * 24))}h` : `${Math.floor(d)}d`;
}

export const isOverdue = (t: Ticket, now: number): boolean =>
  isOpen(t) && ageDays(t, now) > SLA_DAYS[t.coPrio];

export const isNearTarget = (t: Ticket, now: number): boolean =>
  isOpen(t) && !isOverdue(t, now) && ageDays(t, now) > SLA_DAYS[t.coPrio] * 0.7;

export function bucketOf(t: Ticket, now: number): Bucket {
  const d = ageDays(t, now);
  return d < 3 ? 1 : d < 8 ? 2 : d < 15 ? 3 : 4;
}

/** '' → "Unassigned"; 'person:X' / 'group:X' → "X". */
export const assigneeLabel = (a: string): string =>
  a ? (a.split(':')[1] ?? a) : 'Unassigned';

export function maskAccount(t: Ticket, revealed: boolean): string {
  if (!t.acct) return '—';
  return revealed ? t.acct : `•••• ${t.acct.slice(-4)}`;
}

/** What the ESCO sees as the owner: the group name, the team for a person, or none yet. */
export function handledBy(t: Ticket): string {
  if (!t.assignee) return 'Awaiting assignment';
  return t.assignee.startsWith('group:')
    ? assigneeLabel(t.assignee)
    : 'Retail Choice team';
}

export const lastUpdate = (t: Ticket): number =>
  t.messages[t.messages.length - 1]?.at ?? t.created;

/** An open ticket with an active (escalated or acknowledged) escalation (D7). */
export const isEscalated = (t: Ticket): boolean =>
  isOpen(t) &&
  (t.escalation?.state === 'escalated' ||
    t.escalation?.state === 'acknowledged');

/** Past target and never escalated: auto-escalation fires at most once (D4). */
export const shouldAutoEscalate = (t: Ticket, now: number): boolean =>
  isOverdue(t, now) && t.escalation === undefined;

/** Past target, and no active escalation or an active one without an ESCO request (D5). */
export function canRequestEscalation(t: Ticket, now: number): boolean {
  if (!isOverdue(t, now)) return false;
  return !isEscalated(t) || !t.escalation?.escoRequest;
}

export const autoEscalationText = (t: Ticket): string =>
  `Auto-escalated: past ${SLA_DAYS[t.coPrio]}-day target for ${t.coPrio}. Moved to ${ESCALATION_GROUP}.`;
