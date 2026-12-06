import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Category, TransactionType } from '../../core/models';
import { errorMessage } from '../../core/utils';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [ReactiveFormsModule, StatusComponent],
  template: `
    <app-status [loading]="loading()" [error]="error()" />

    <form class="card mb-3" [formGroup]="form" (ngSubmit)="save()">
      <div class="card-body row g-2">
        <div class="col-md-5">
          <input class="form-control" placeholder="Category name" aria-label="Category name"
                 formControlName="name" maxlength="50">
        </div>
        <div class="col-md-4">
          <select class="form-select" aria-label="Category type" formControlName="type">
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </div>
        <div class="col-md-3 d-flex gap-2">
          <button class="btn btn-primary flex-fill" [disabled]="form.invalid">{{ editingId() ? 'Update' : 'Add' }}</button>
          @if (editingId()) {
            <button type="button" class="btn btn-outline-secondary" (click)="cancel()">Cancel</button>
          }
        </div>
      </div>
    </form>

    @if (reassigning(); as source) {
      <div class="alert alert-warning">
        <p class="mb-2">"{{ source.name }}" has transactions. Move them to another category, then delete it.</p>
        <div class="d-flex flex-wrap gap-2">
          <select #target class="form-select w-auto" aria-label="Move to category">
            @for (c of targets(source); track c.id) {
              <option [value]="c.id">{{ c.name }}</option>
            }
          </select>
          <button class="btn btn-danger" (click)="remove(source, +target.value)">Move and delete</button>
          <button class="btn btn-outline-secondary" (click)="reassigning.set(null)">Cancel</button>
        </div>
      </div>
    }

    <div class="row g-3">
      @for (group of groups; track group.type) {
        <div class="col-md-6">
          <div class="card">
            <div class="card-header">{{ group.label }}</div>
            <ul class="list-group list-group-flush">
              @for (c of targetsOfType(group.type); track c.id) {
                <li class="list-group-item d-flex justify-content-between align-items-center">
                  <span>{{ c.name }}</span>
                  @if (c.predefined) {
                    <span class="badge text-bg-secondary">Predefined</span>
                  } @else {
                    <span>
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(c)">Edit</button>
                      <button class="btn btn-sm btn-outline-danger" (click)="confirmRemove(c)">Delete</button>
                    </span>
                  }
                </li>
              }
            </ul>
          </div>
        </div>
      }
    </div>
  `,
})
export class CategoriesComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  categories = signal<Category[]>([]);
  editingId = signal<number | null>(null);
  reassigning = signal<Category | null>(null);
  loading = signal(false);
  error = signal('');
  readonly groups: { type: TransactionType; label: string }[] = [
    { type: 'EXPENSE', label: 'Expense categories' },
    { type: 'INCOME', label: 'Income categories' },
  ];
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    type: ['EXPENSE' as TransactionType, Validators.required],
  });

  ngOnInit() {
    this.load();
  }

  targetsOfType(type: TransactionType) {
    return this.categories().filter((c) => c.type === type);
  }

  targets(source: Category) {
    return this.targetsOfType(source.type).filter((c) => c.id !== source.id);
  }

  save() {
    this.error.set('');
    this.api.saveCategory(this.editingId(), this.form.getRawValue()).subscribe({
      next: () => {
        this.cancel();
        this.load();
      },
      error: (e: HttpErrorResponse) => this.error.set(errorMessage(e)),
    });
  }

  edit(c: Category) {
    this.editingId.set(c.id);
    this.form.setValue({ name: c.name, type: c.type });
    this.form.controls.type.disable(); // type cannot change after creation
  }

  cancel() {
    this.editingId.set(null);
    this.form.controls.type.enable();
    this.form.reset();
  }

  confirmRemove(c: Category) {
    if (confirm(`Delete "${c.name}"?`)) this.remove(c);
  }

  remove(c: Category, reassignTo?: number) {
    this.error.set('');
    this.api.deleteCategory(c.id, reassignTo).subscribe({
      next: () => {
        this.reassigning.set(null);
        if (this.editingId() === c.id) this.cancel();
        this.load();
      },
      error: (e: HttpErrorResponse) => {
        // The backend answers 409 and mentions reassignTo when the category is in use.
        if (e.status === 409 && String(e.error?.message).includes('reassignTo')) {
          this.reassigning.set(c);
        } else {
          this.error.set(errorMessage(e));
        }
      },
    });
  }

  private load() {
    this.loading.set(true);
    this.api.categories().subscribe({
      next: (c) => {
        this.categories.set(c);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
