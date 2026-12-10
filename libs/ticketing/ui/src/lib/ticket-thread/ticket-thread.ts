import { DatePipe } from '@angular/common';
import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Badge } from '@ras/shared/ui';
import { Message } from '@ras/ticketing/domain';

type Variant = 'esco' | 'company' | 'internal' | 'system';

const VARIANTS: Record<Variant, string> = {
  esco: 'border border-gray-300 bg-white text-sm',
  company: 'border border-primary-100 bg-primary-50 text-sm',
  internal: 'border border-flag-border bg-flag-50 text-sm',
  system:
    'border border-dashed border-gray-300 bg-gray-50 text-xs text-ink-muted',
};

/** The ticket conversation: ESCO, Company, internal-note and system messages. */
@Component({
  selector: 'ras-ticket-thread',
  imports: [Badge, DatePipe],
  template: `
    <div aria-label="Conversation" role="group" class="grid gap-2.5">
      @for (m of shown(); track $index) {
        <div
          [attr.data-role]="m.role"
          class="rounded-sm px-3.5 py-2.5 {{ variants[variant(m)] }}"
        >
          <div class="mb-1 flex flex-wrap items-center gap-2 text-xs">
            <b class="text-ink">{{ m.who }}</b>
            @if (m.role !== 'system') {
              <span class="text-ink-muted">{{
                m.role === 'esco' ? 'ESCO' : 'Con Edison'
              }}</span>
            }
            @if (m.channel !== 'system') {
              <span
                data-part="channel"
                [rasBadge]="m.internal ? 'flag' : 'neutral'"
                shape="square"
                >{{
                  m.internal
                    ? 'Internal note'
                    : m.channel === 'email'
                      ? '✉ Email'
                      : 'Portal'
                }}</span
              >
            }
            <span class="text-ink-muted">{{
              m.at | date: 'MMM d, h:mm a'
            }}</span>
          </div>
          <div>{{ m.text }}</div>
        </div>
      }
    </div>
  `,
})
export class TicketThread {
  readonly messages = input.required<readonly Message[]>();
  /** Internal notes are for Company users only. */
  readonly showInternal = input(false, { transform: booleanAttribute });

  protected readonly variants = VARIANTS;
  protected readonly shown = computed(() =>
    this.messages().filter((m) => this.showInternal() || !m.internal),
  );

  protected variant(m: Message): Variant {
    if (m.role === 'system') return 'system';
    if (m.role === 'company') return m.internal ? 'internal' : 'company';
    return 'esco';
  }
}
