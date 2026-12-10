import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Bucket, BucketStat } from '@ras/ticketing/domain';
import { AgingBuckets } from './aging-buckets';

const STATS: BucketStat[] = [
  { bucket: 1, label: '0–2 days', count: 3, overdue: 0, pct: 100 },
  { bucket: 2, label: '3–7 days', count: 3, overdue: 1, pct: 100 },
  { bucket: 3, label: '8–14 days', count: 2, overdue: 2, pct: 67 },
  { bucket: 4, label: '15+ days', count: 3, overdue: 3, pct: 100 },
];

@Component({
  imports: [AgingBuckets],
  template: `<ras-aging-buckets
    [stats]="stats"
    [selected]="selected()"
    (bucketSelect)="picked.push($event)"
  />`,
})
class Host {
  readonly stats = STATS;
  readonly selected = signal<Bucket | null>(null);
  picked: Bucket[] = [];
}

describe('AgingBuckets', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = () =>
      Array.from(el.querySelectorAll('button')) as HTMLButtonElement[];
    return { fixture, el, buttons };
  }

  it('has the section heading and four bucket buttons', () => {
    const { el, buttons } = setup();
    expect(el.querySelector('h2')?.textContent?.trim()).toBe(
      'Open tickets by age · select a bar to filter',
    );
    expect(buttons().length).toBe(4);
    expect(buttons()[2].textContent).toContain('2');
    expect(buttons()[2].textContent).toContain('8–14 days');
  });

  it('draws proportional fills in the bucket colours', () => {
    const { el } = setup();
    const fills = Array.from(
      el.querySelectorAll('[data-part="fill"]'),
    ) as HTMLElement[];
    expect(fills.map((f) => f.style.width)).toEqual([
      '100%',
      '100%',
      '67%',
      '100%',
    ]);
    expect(fills[0].classList).toContain('bg-brand-cyan');
    expect(fills[1].classList).toContain('bg-brand-cyan');
    expect(fills[2].classList).toContain('bg-attention');
    expect(fills[3].classList).toContain('bg-error');
  });

  it('says how many are past target', () => {
    const { buttons } = setup();
    expect(buttons()[0].textContent).toContain('All within target');
    expect(buttons()[3].textContent).toContain('3 past target');
  });

  it('emits the bucket and shows the selection pressed', () => {
    const { fixture, buttons } = setup();
    buttons()[3].click();
    expect(fixture.componentInstance.picked).toEqual([4]);
    expect(buttons()[3].getAttribute('aria-pressed')).toBe('false');
    fixture.componentInstance.selected.set(4);
    fixture.detectChanges();
    expect(buttons()[3].getAttribute('aria-pressed')).toBe('true');
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('false');
  });
});
