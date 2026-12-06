import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Budget, Category } from '../../core/models';
import { currentMonth, errorMessage } from '../../core/utils';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule, StatusComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <input type="month" class="form-control w-auto" aria-label="Month" [value]="month()"
             (change)="changeMonth($event)">
    </div>
    <app-status [loading]="loading()" [error]="error()" />

    <form class="card mb-3" [formGroup]="form" (ngSubmit)="save()">
      <div class="card-body row g-2">
        <div class="col-md-5">
          <select class="form-select" aria-label="Budget category" formControlName="categoryId">
            <option [ngValue]="null">Overall (all expenses)</option>
            @for (c of categories(); track c.id) {
              <option [ngValue]="c.id">{{ c.name }}</option>
            }
          </select>
        </div>
        <div class="col-md-4">
          <input type="number" step="0.01" min="0.01" class="form-control" placeholder="Budget amount"
                 aria-label="Budget amount" formControlName="amount">
        </div>
        <div class="col-md-3 d-flex gap-2">
          <button class="btn btn-primary flex-fill" [disabled]="form.invalid">{{ editingId() ? 'Update' : 'Set budget' }}</button>
          @if (editingId()) {
            <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Cancel</button>
          }
        </div>
      </div>
    </form>

    @for (b of budgets(); track b.id) {
      <div class="card mb-3">
        <div class="card-body">
          <div class="d-flex justify-content-between gap-2">
            <h2 class="h6">{{ b.categoryName }}</h2>
            <span>
              <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(b)">Edit</button>
              <button class="btn btn-sm btn-outline-danger" (click)="remove(b)">Delete</button>
            </span>
          </div>
          <div class="progress my-2" role="progressbar" [attr.aria-label]="b.categoryName + ' budget used'"
               [attr.aria-valuenow]="b.percentUsed" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar" [class.bg-success]="b.status === 'OK'" [class.bg-warning]="b.status === 'WARNING'"
                 [class.bg-danger]="b.status === 'EXCEEDED'" [style.width.%]="b.percentUsed > 100 ? 100 : b.percentUsed"></div>
          </div>
          <div class="small">
            Spent {{ b.spent | currency: 'INR' }} of {{ b.amount | currency: 'INR' }} ({{ b.percentUsed }}%).
            Remaining {{ b.remaining | currency: 'INR' }}.
          </div>
          @if (b.status === 'WARNING') {
            <div class="alert alert-warning py-1 mt-2 mb-0">Warning: you have used 80% or more of this budget.</div>
          }
          @if (b.status === 'EXCEEDED') {
            <div class="alert alert-danger py-1 mt-2 mb-0">Budget exceeded.</div>
          }
        </div>
      </div>
    } @empty {
      @if (!loading()) { <p class="text-muted">No budgets for this month.</p> }
    }
  `,
})
export class BudgetsComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private request?: Subscription;

  month = signal(currentMonth());
  categories = signal<Category[]>([]);
  budgets = signal<Budget[]>([]);
  editingId = signal<number | null>(null);
  loading = signal(false);
  error = signal('');
  form = this.fb.group({
    categoryId: this.fb.control<number | null>(null),
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
  });

  ngOnInit() {
    this.api.categories('EXPENSE').subscribe({
      next: (c) => this.categories.set(c),
      error: (e: HttpErrorResponse) => this.error.set(errorMessage(e)),
    });
    this.load();
  }

  changeMonth(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    if (value) {
      this.month.set(value);
      this.cancel();
      this.load();
    }
  }

  save() {
    const v = this.form.getRawValue();
    this.error.set('');
    this.api.saveBudget(this.editingId(), { categoryId: v.categoryId, amount: v.amount!, month: this.month() })
      .subscribe({
        next: () => {
          this.cancel();
          this.load();
        },
        error: (e: HttpErrorResponse) => this.error.set(errorMessage(e)),
      });
  }

  edit(b: Budget) {
    this.editingId.set(b.id);
    this.form.setValue({ categoryId: b.categoryId, amount: b.amount });
  }

  cancel() {
    this.editingId.set(null);
    this.form.reset();
  }

  remove(b: Budget) {
    if (!confirm(`Delete the ${b.categoryName} budget?`)) return;
    this.api.deleteBudget(b.id).subscribe({
      next: () => {
        this.cancel();
        this.load();
      },
      error: (e: HttpErrorResponse) => this.error.set(errorMessage(e)),
    });
  }

  private load() {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.budgets.set([]);
    this.request = this.api.budgets(this.month()).subscribe({
      next: (b) => {
        this.budgets.set(b);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
