import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Button, Input, SegmentedControl, SegmentOption } from '@ras/shared/ui';
import { ReplyMode, Role } from '@ras/ticketing/domain';

export interface ComposerSend {
  text: string;
  mode: ReplyMode;
  alsoEmail: boolean;
  markAwaiting: boolean;
}

const MODES: readonly SegmentOption<ReplyMode>[] = [
  { value: 'reply', label: 'Reply to ESCO' },
  { value: 'note', label: 'Internal note' },
];

/** The drawer's reply box: message type (Company), email options, Reopen and Send. */
@Component({
  selector: 'ras-reply-composer',
  imports: [Button, Input, SegmentedControl],
  template: `
    <div class="grid gap-2.5">
      <textarea
        #box
        rasInput
        size="sm"
        class="w-full"
        [attr.aria-label]="company() ? 'Message' : 'Reply to Con Edison'"
        [placeholder]="placeholder()"
        [value]="text()"
        (input)="text.set(box.value)"
      ></textarea>
      <div class="flex flex-wrap items-center gap-3 text-sm">
        @if (company()) {
          <ras-segmented
            label="Message type"
            tone="neutral"
            [options]="modes"
            [value]="mode()"
            (valueChange)="modeChange.emit($event)"
          />
        }
        @if (!company() || mode() === 'reply') {
          <label class="flex items-center gap-1.5">
            <input
              type="checkbox"
              [checked]="alsoEmail()"
              (change)="alsoEmail.set(asChecked($event))"
            />
            {{ company() ? 'Also email the ESCO' : 'Also email me a copy' }}
          </label>
        }
        @if (company() && mode() === 'reply') {
          <label class="flex items-center gap-1.5">
            <input
              type="checkbox"
              [checked]="markAwaiting()"
              (change)="markAwaiting.set(asChecked($event))"
            />
            Mark Awaiting ESCO
          </label>
        }
        <span class="flex-1" aria-hidden="true"></span>
        @if (canReopen()) {
          <button
            rasButton="secondary"
            size="sm"
            type="button"
            (click)="reopen.emit()"
          >
            Reopen
          </button>
        }
        <button rasButton size="sm" type="button" (click)="submit()">
          Send
        </button>
      </div>
    </div>
  `,
})
export class ReplyComposer {
  readonly role = input.required<Role>();
  readonly mode = input<ReplyMode>('reply');
  readonly canReopen = input(false, { transform: booleanAttribute });

  readonly modeChange = output<ReplyMode>();
  readonly send = output<ComposerSend>();
  readonly reopen = output<void>();

  protected readonly modes = MODES;
  protected readonly text = signal('');
  protected readonly alsoEmail = signal(true);
  protected readonly markAwaiting = signal(false);
  private readonly box =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('box');

  protected readonly company = computed(() => this.role() === 'company');
  protected readonly placeholder = computed(() =>
    !this.company()
      ? 'Reply to Con Edison'
      : this.mode() === 'note'
        ? 'Internal note, visible to Company users only'
        : 'Reply to the ESCO',
  );

  protected asChecked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  /** Blank text focuses the box; otherwise emit, then start over as a fresh composer. */
  protected submit(): void {
    const text = this.text().trim();
    if (!text) {
      this.box().nativeElement.focus();
      return;
    }
    this.send.emit({
      text,
      mode: this.company() ? this.mode() : 'reply',
      alsoEmail: this.alsoEmail(),
      markAwaiting: this.markAwaiting(),
    });
    this.text.set('');
    this.alsoEmail.set(true);
    this.markAwaiting.set(false);
  }
}
