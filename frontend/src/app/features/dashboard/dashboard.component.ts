import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowDownLeft, LucideArrowUpRight, LucideInbox, LucidePiggyBank, LucideTrendingDown, LucideTrendingUp,
  LucideTriangleAlert, LucideWallet,
} from '@lucide/angular';
import { Subscription, forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Budget, Dashboard } from '../../core/models';
import { currentMonth, errorMessage, percentChange } from '../../core/utils';
import { ChartComponent } from '../../shared/chart.component';
import { categoryChart, categoryColor, incomeExpenseChart } from '../../shared/charts';
import { StatCardComponent } from '../../shared/stat-card.component';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [
    CurrencyPipe, DatePipe, DecimalPipe, RouterLink, ChartComponent, StatCardComponent, StatusComponent,
    LucideArrowDownLeft, LucideArrowUpRight, LucideInbox, LucideTriangleAlert,
  ],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private request?: Subscription;

  readonly icons = {
    balance: LucideWallet, income: LucideTrendingUp, expense: LucideTrendingDown, savings: LucidePiggyBank,
  };
  readonly color = categoryColor;

  month = signal(currentMonth());
  data = signal<Dashboard | null>(null);
  budgets = signal<Budget[]>([]);
  loading = signal(false);
  error = signal('');

  pie = computed(() => (this.data() ? categoryChart(this.data()!.expenseByCategory, false) : null));
  bar = computed(() => (this.data() ? incomeExpenseChart(this.data()!.incomeVsExpense) : null));

  categories = computed(() => {
    const rows = this.data()?.expenseByCategory ?? [];
    const sum = rows.reduce((total, r) => total + r.total, 0);
    return rows.map((r) => ({ ...r, percent: sum ? (r.total / sum) * 100 : 0 }));
  });

  /** Compares the chosen month with the one before it. */
  changes = computed(() => {
    const d = this.data();
    const previous = d?.incomeVsExpense.at(-2);
    return {
      income: d ? percentChange(d.monthlyIncome, previous?.income) : null,
      expense: d ? percentChange(d.monthlyExpenses, previous?.expense) : null,
      savings: d ? percentChange(d.monthlySavings, previous?.savings) : null,
    };
  });

  ngOnInit() {
    this.load();
  }

  changeMonth(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    if (value) {
      this.month.set(value);
      this.load();
    }
  }

  load() {
    this.request?.unsubscribe(); // ignore a slower, older response
    this.loading.set(true);
    this.error.set('');
    this.data.set(null);
    this.request = forkJoin([this.api.dashboard(this.month()), this.api.budgets(this.month())]).subscribe({
      next: ([dashboard, budgets]) => {
        this.data.set(dashboard);
        this.budgets.set(budgets);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
