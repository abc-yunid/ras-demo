import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Badge } from './badge';

@Component({
  imports: [Badge],
  template: `
    <span rasBadge id="bare">Closed</span>
    <span rasBadge="primary" id="primary">New</span>
    <span rasBadge="primary-solid" id="solid">In progress</span>
    <span rasBadge="attention" id="attention">Awaiting ESCO</span>
    <span rasBadge="success" id="success">Resolved</span>
    <span rasBadge="error" id="error">Urgent</span>
    <span rasBadge="flag" id="flag">⚑ Flagged</span>
    <span rasBadge="neutral" id="neutral">Low</span>
    <span rasBadge="error" shape="square" id="square">Urgent</span>
    <span rasBadge="primary" dot id="dot">New</span>
  `,
})
class Host {}

describe('Badge', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(
        `#${id}`,
      ) as HTMLElement;
  }

  it('treats a bare attribute as neutral, pill shaped', () => {
    const el = render()('bare');
    expect(el.classList).toContain('bg-gray-100');
    expect(el.classList).toContain('text-ink-muted');
    expect(el.classList).toContain('rounded-pill');
    expect(el.classList).toContain('text-xs');
    expect(el.textContent).toBe('Closed');
  });

  it.each([
    ['primary', ['bg-primary-50', 'text-primary-dark']],
    ['solid', ['bg-primary-100', 'text-primary-dark']],
    ['attention', ['bg-attention-50', 'text-attention-ink']],
    ['success', ['bg-white', 'text-success', 'border-success']],
    ['error', ['bg-white', 'text-error', 'border-error']],
    ['flag', ['bg-flag-50', 'text-flag', 'border-flag-border']],
    ['neutral', ['bg-gray-100', 'text-ink-muted']],
  ])('renders the %s tone', (id, classes) => {
    const el = render()(id);
    for (const c of classes) expect(el.classList).toContain(c);
  });

  it('never puts primary text on the primary tint', () => {
    const el = render()('primary');
    expect(el.classList).not.toContain('text-primary');
  });

  it('renders the square shape with small corners', () => {
    const el = render()('square');
    expect(el.classList).toContain('rounded-sm');
    expect(el.classList).not.toContain('rounded-pill');
  });

  it('adds a current-colour dot only when asked', () => {
    const q = render();
    expect(q('dot').classList).toContain('before:bg-current');
    expect(q('primary').classList).not.toContain('before:bg-current');
  });
});
