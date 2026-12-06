import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Category, Page, Transaction, TransactionType } from '../../core/models';
import { errorMessage, today } from '../../core/utils';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, StatusComponent],
  templateUrl: './transactions.component.html',
})
export class TransactionsComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private request?: Subscription;
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  /** undefined on the History page, which shows both types. */
  readonly type: TransactionType | undefined = inject(ActivatedRoute).snapshot.data['type'];
  readonly title = this.type === 'INCOME' ? 'Income' : this.type === 'EXPENSE' ? 'Expenses' : 'Transaction history';

  categories = signal<Category[]>([]);
  page = signal<Page<Transaction> | null>(null);
  editingId = signal<number | null>(null);
  loading = signal(false);
  saving = signal(false);
  error = signal('');
  formCategories = computed(() => this.categories().filter((c) => c.type === this.type));

  form = this.fb.group({
    categoryId: this.fb.control<number | null>(null, Validators.required),
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    transactionDate: this.fb.nonNullable.control(today(), Validators.required),
    description: this.fb.nonNullable.control('', Validators.maxLength(255)),
  });

  filters = this.fb.nonNullable.group({
    search: '',
    type: '',
    categoryId: '',
    from: '',
    to: '',
    minAmount: this.fb.control<number | null>(null),
    maxAmount: this.fb.control<number | null>(null),
    sortBy: 'date',
    direction: 'desc',
  });

  /** Filters change only when "Apply" is pressed, so paging stays consistent. */
  private applied = this.filters.getRawValue();

  ngOnInit() {
    this.api.categories(this.type).subscribe({
      next: (c) => this.categories.set(c),
      error: (e: HttpErrorResponse) => this.error.set(errorMessage(e)),
    });
    // The top bar search arrives as ?search=..., including while this page is already open.
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((query) => {
      this.filters.reset();
      this.filters.patchValue({ search: query.get('search') ?? '' });
      this.applyFilters();
    });
  }

  load(pageNumber: number) {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    const filters = { ...this.applied, type: this.type ?? this.applied.type, page: pageNumber, size: 10 };
    this.request = this.api.history(filters).subscribe({
      next: (page) => {
        // Deleting the last row of the last page would leave an empty page.
        if (!page.content.length && pageNumber > 0) {
          this.load(pageNumber - 1);
          return;
        }
        this.page.set(page);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  applyFilters() {
    this.applied = this.filters.getRawValue();
    this.load(0);
  }

  clearFilters() {
    this.filters.reset();
    this.applyFilters();
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.router.navigate([], { relativeTo: this.route, queryParams: {} });
    }
  }

  save() {
    if (!this.type || this.form.invalid) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.error.set('');
    this.api
      .saveTransaction(this.type, this.editingId(), {
        categoryId: v.categoryId!,
        amount: v.amount!,
        transactionDate: v.transactionDate,
        description: v.description,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.cancelEdit();
          this.load(this.page()?.page ?? 0);
        },
        error: (e: HttpErrorResponse) => this.fail(e),
      });
  }

  edit(t: Transaction) {
    this.editingId.set(t.id);
    this.form.setValue({
      categoryId: t.categoryId,
      amount: t.amount,
      transactionDate: t.transactionDate,
      description: t.description ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset();
  }

  remove(t: Transaction) {
    if (!confirm('Delete this transaction?')) return;
    this.api.deleteTransaction(t.transactionType, t.id).subscribe({
      next: () => {
        if (this.editingId() === t.id) this.cancelEdit();
        this.load(this.page()?.page ?? 0);
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  private fail(e: HttpErrorResponse) {
    this.error.set(errorMessage(e));
    this.loading.set(false);
    this.saving.set(false);
  }
}
