import { Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';
import Chart, { ChartConfiguration } from 'chart.js/auto';

Chart.defaults.font.family = "'Inter Variable', Inter, system-ui, sans-serif";
Chart.defaults.color = '#6b677e';

/** Thin wrapper around Chart.js: redraws whenever the config changes. */
@Component({
  selector: 'app-chart',
  template: `<div class="chart-box"><canvas #canvas role="img" [attr.aria-label]="label()"></canvas></div>`,
})
export class ChartComponent implements OnDestroy {
  config = input.required<ChartConfiguration<any>>();
  label = input('Chart');
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    effect(() => {
      const config = this.config();
      const element = this.canvas().nativeElement;
      this.chart?.destroy();
      this.chart = new Chart(element, {
        ...config,
        options: { responsive: true, maintainAspectRatio: false, ...config.options },
      });
    });
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }
}
