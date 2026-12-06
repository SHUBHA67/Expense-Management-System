import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/utils';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [ReactiveFormsModule, RouterLink, StatusComponent],
  template: `
    <div class="card mx-auto mt-5" style="max-width: 420px">
      <div class="card-body p-4">
        <h1 class="h4 mb-3">Create account</h1>
        <app-status [loading]="loading()" [error]="error()" />
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label class="form-label" for="fullName">Full name</label>
          <input id="fullName" class="form-control mb-3" formControlName="fullName" maxlength="100">
          <label class="form-label" for="email">Email</label>
          <input id="email" type="email" class="form-control mb-3" formControlName="email" autocomplete="email">
          <label class="form-label" for="password">Password (8 to 64 characters)</label>
          <input id="password" type="password" class="form-control mb-3" formControlName="password"
                 autocomplete="new-password">
          <button class="btn btn-primary w-100" [disabled]="form.invalid || loading()">Register</button>
        </form>
        <p class="mt-3 mb-0">Have an account? <a routerLink="/login">Log in</a></p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  loading = signal(false);
  error = signal('');
  form = inject(FormBuilder).nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(64)]],
  });

  submit() {
    this.loading.set(true);
    this.error.set('');
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e: HttpErrorResponse) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
