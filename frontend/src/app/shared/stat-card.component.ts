import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { LucideDynamicIcon, LucideIconInput } from '@lucide/angular';

/** Summary card used by the dashboard and reports. Only label and value are required. */
@Component({
  selector: 'app-stat-card',
  imports: [CurrencyPipe, DecimalPipe, LucideDynamicIcon],
  template: `
    <div class="card stat-card" [class]="tone()">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div class="fw-semibold small">{{ label() }}</div>
          @if (icon(); as i) {
            <span class="stat-icon"><svg [lucideIcon]="i" [size]="19"></svg></span>
          }
        </div>
        <div class="stat-value" [class]="color()">{{ value() | currency: 'INR' }}</div>
        @if (note()) {
          <div class="small text-muted mt-1">{{ note() }}</div>
        }
        @if (change() !== null) {
          <span class="change mt-2" [class]="(change()! >= 0) === higherIsGood() ? 'text-success' : 'text-danger'">
            @if (change() === 0) {
              No change {{ changeLabel() }}
            } @else {
              {{ change()! > 0 ? '▲' : '▼' }} {{ abs(change()!) | number: '1.0-1' }}% {{ changeLabel() }}
            }
          </span>
        }
      </div>
    </div>
  `,
})
export class StatCardComponent {
  label = input.required<string>();
  value = input.required<number>();
  color = input('');
  tone = input<'' | 'cream' | 'lime' | 'lavender' | 'purple'>('');
  icon = input<LucideIconInput | null>(null);
  note = input('');
  change = input<number | null>(null);
  changeLabel = input('');
  higherIsGood = input(true);
  readonly abs = Math.abs;
}
