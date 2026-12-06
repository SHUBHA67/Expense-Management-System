import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Report } from '../../core/models';
import { currentMonth, errorMessage, today } from '../../core/utils';
import { ChartComponent } from '../../shared/chart.component';
import { categoryChart, incomeExpenseChart } from '../../shared/charts';
import { StatCardComponent } from '../../shared/stat-card.component';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule, ChartComponent, StatCardComponent, StatusComponent],
  template: `
    <form class="card mb-3" [formGroup]="form" (ngSubmit)="load()">
      <div class="card-body row g-2">
        <div class="col-md-3">
          <select class="form-select" aria-label="Report type" formControlName="kind">
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="range">Date range</option>
          </select>
        </div>
        @switch (form.controls.kind.value) {
          @case ('monthly') {
            <div class="col-md-3"><input type="month" class="form-control" aria-label="Month" formControlName="month"></div>
          }
          @case ('yearly') {
            <div class="col-md-3"><input type="number" class="form-control" aria-label="Year" formControlName="year"></div>
          }
          @case ('range') {
            <div class="col-md-3"><input type="date" class="form-control" aria-label="From date" formControlName="from"></div>
            <div class="col-md-3"><input type="date" class="form-control" aria-label="To date" formControlName="to"></div>
          }
        }
        <div class="col-md-2"><button class="btn btn-primary w-100">Show</button></div>
      </div>
    </form>
    <app-status [loading]="loading()" [error]="error()" />

    @if (report(); as r) {
      <p class="text-muted">{{ r.from }} to {{ r.to }}</p>
      <div class="row g-3 mb-3">
        <div class="col-md-4"><app-stat-card label="Income" [value]="r.totalIncome" color="text-success" /></div>
        <div class="col-md-4"><app-stat-card label="Expenses" [value]="r.totalExpenses" color="text-danger" /></div>
        <div class="col-md-4"><app-stat-card label="Savings" [value]="r.savings" /></div>
      </div>
      <div class="row g-3">
        <div class="col-lg-5">
          <div class="card h-100"><div class="card-body">
            <h2 class="h6">Expenses by category</h2>
            @if (r.expenseByCategory.length) {
              <app-chart [config]="pie()!" label="Expenses by category" />
              <table class="table mt-3 mb-0">
                <tbody>
                  @for (c of r.expenseByCategory; track c.categoryId) {
                    <tr><td>{{ c.categoryName }}</td><td class="text-end">{{ c.total | currency: 'INR' }}</td></tr>
                  }
                </tbody>
              </table>
            } @else {
              <p class="text-muted">No expenses in this period.</p>
            }
          </div></div>
        </div>
        <div class="col-lg-7">
          <div class="card h-100"><div class="card-body">
            <h2 class="h6">Income vs expense and savings</h2>
            <app-chart [config]="bar()!" label="Income and expense by month" />
            <div class="table-responsive mt-3">
              <table class="table mb-0">
                <thead><tr><th>Month</th><th class="text-end">Income</th><th class="text-end">Expense</th><th class="text-end">Savings</th></tr></thead>
                <tbody>
                  @for (m of r.months; track m.month) {
                    <tr>
                      <td class="text-nowrap">{{ m.month }}</td>
                      <td class="text-end">{{ m.income | currency: 'INR' }}</td>
                      <td class="text-end">{{ m.expense | currency: 'INR' }}</td>
                      <td class="text-end">{{ m.savings | currency: 'INR' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div></div>
        </div>
      </div>
    }
  `,
})
export class ReportsComponent implements OnInit {
  private api = inject(ApiService);
  private request?: Subscription;

  report = signal<Report | null>(null);
  loading = signal(false);
  error = signal('');
  pie = computed(() => (this.report() ? categoryChart(this.report()!.expenseByCategory) : null));
  bar = computed(() => (this.report() ? incomeExpenseChart(this.report()!.months) : null));
  form = inject(FormBuilder).nonNullable.group({
    kind: 'monthly' as 'monthly' | 'yearly' | 'range',
    month: currentMonth(),
    year: Number(today().slice(0, 4)),
    from: `${today().slice(0, 4)}-01-01`,
    to: today(),
  });

  ngOnInit() {
    this.load();
  }

  load() {
    const { kind, month, year, from, to } = this.form.getRawValue();
    const params = kind === 'monthly' ? { month } : kind === 'yearly' ? { year } : { from, to };
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    this.report.set(null);
    this.request = this.api.report(kind, params).subscribe({
      next: (r) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
