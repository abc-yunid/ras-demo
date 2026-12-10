import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ReplyMode, Role } from '@ras/ticketing/domain';
import { ComposerSend, ReplyComposer } from './reply-composer';

@Component({
  imports: [ReplyComposer],
  template: `
    <ras-reply-composer
      [role]="role()"
      [mode]="mode()"
      [canReopen]="canReopen()"
      (modeChange)="mode.set($event)"
      (send)="sent.push($event)"
      (reopen)="reopens = reopens + 1"
    />
  `,
})
class Host {
  readonly role = signal<Role>('company');
  readonly mode = signal<ReplyMode>('reply');
  readonly canReopen = signal(false);
  sent: ComposerSend[] = [];
  reopens = 0;
}

describe('ReplyComposer', () => {
  function setup(role: Role = 'company') {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.role.set(role);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const textarea = () => el.querySelector('textarea') as HTMLTextAreaElement;
    const button = (label: string) =>
      Array.from(el.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === label,
      ) as HTMLButtonElement | undefined;
    const checkbox = (label: string) =>
      Array.from(el.querySelectorAll('label'))
        .find((l) => l.textContent?.includes(label))
        ?.querySelector('input') as HTMLInputElement | undefined;
    const type = (text: string) => {
      textarea().value = text;
      textarea().dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    return {
      fixture,
      el,
      textarea,
      button,
      checkbox,
      type,
      host: fixture.componentInstance,
    };
  }

  it('Company: message type toggle, labels and checkboxes in reply mode', () => {
    const { el, textarea, checkbox } = setup();
    expect(el.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Message type',
    );
    expect(textarea().getAttribute('aria-label')).toBe('Message');
    expect(textarea().placeholder).toBe('Reply to the ESCO');
    expect(checkbox('Also email the ESCO')?.checked).toBe(true);
    expect(checkbox('Mark Awaiting ESCO')?.checked).toBe(false);
  });

  it('Company note mode hides both checkboxes and changes the placeholder', () => {
    const { fixture, button, textarea, checkbox } = setup();
    button('Internal note')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mode()).toBe('note');
    expect(textarea().placeholder).toBe(
      'Internal note, visible to Company users only',
    );
    expect(checkbox('Also email')).toBeUndefined();
    expect(checkbox('Mark Awaiting ESCO')).toBeUndefined();
  });

  it('ESCO: no toggle, own labels, no Mark Awaiting', () => {
    const { el, textarea, checkbox } = setup('esco');
    expect(el.querySelector('[role="group"]')).toBeNull();
    expect(textarea().getAttribute('aria-label')).toBe('Reply to Con Edison');
    expect(textarea().placeholder).toBe('Reply to Con Edison');
    expect(checkbox('Also email me a copy')?.checked).toBe(true);
    expect(checkbox('Mark Awaiting ESCO')).toBeUndefined();
  });

  it('Reopen only when allowed, and it emits', () => {
    const { fixture, button, host } = setup('esco');
    expect(button('Reopen')).toBeUndefined();
    host.canReopen.set(true);
    fixture.detectChanges();
    button('Reopen')?.click();
    expect(host.reopens).toBe(1);
  });

  it('blank Send focuses the textarea and emits nothing', () => {
    const { button, textarea, type, host } = setup();
    type('   ');
    button('Send')?.click();
    expect(document.activeElement).toBe(textarea());
    expect(host.sent).toEqual([]);
  });

  it('Send emits the text and choices, then clears and resets', () => {
    const { fixture, button, textarea, checkbox, type, host } = setup();
    type('Which invoice?');
    checkbox('Mark Awaiting ESCO')?.click();
    checkbox('Also email the ESCO')?.click();
    fixture.detectChanges();
    button('Send')?.click();
    fixture.detectChanges();
    expect(host.sent).toEqual([
      {
        text: 'Which invoice?',
        mode: 'reply',
        alsoEmail: false,
        markAwaiting: true,
      },
    ]);
    expect(textarea().value).toBe('');
    expect(checkbox('Also email the ESCO')?.checked).toBe(true);
    expect(checkbox('Mark Awaiting ESCO')?.checked).toBe(false);
  });
});
