import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/utils';
import { StatusComponent } from '../../shared/status.component';

@Component({
  imports: [ReactiveFormsModule, StatusComponent],
  template: `
    <app-status [error]="error()" />
    @if (message()) { <div class="alert alert-success" role="status">{{ message() }}</div> }

    <div class="row g-3">
      <div class="col-md-6">
        <form class="card" [formGroup]="profileForm" (ngSubmit)="saveProfile()">
          <div class="card-body">
            <h2 class="h6">Your details</h2>
            <p class="text-muted">{{ email() }}</p>
            <label class="form-label" for="fullName">Full name</label>
            <input id="fullName" class="form-control mb-3" formControlName="fullName" maxlength="100">
            <button class="btn btn-primary" [disabled]="profileForm.invalid">Save</button>
          </div>
        </form>
      </div>
      <div class="col-md-6">
        <form class="card" [formGroup]="passwordForm" (ngSubmit)="changePassword()">
          <div class="card-body">
            <h2 class="h6">Change password</h2>
            <label class="form-label" for="current">Current password</label>
            <input id="current" type="password" class="form-control mb-3" formControlName="currentPassword"
                   autocomplete="current-password">
            <label class="form-label" for="new">New password (8 to 64 characters)</label>
            <input id="new" type="password" class="form-control mb-3" formControlName="newPassword"
                   autocomplete="new-password">
            <button class="btn btn-primary" [disabled]="passwordForm.invalid">Change password</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  email = signal('');
  message = signal('');
  error = signal('');
  profileForm = this.fb.nonNullable.group({ fullName: ['', Validators.required] });
  passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(64)]],
  });

  ngOnInit() {
    this.auth.profile().subscribe({
      next: (u) => {
        this.email.set(u.email);
        this.profileForm.setValue({ fullName: u.fullName });
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  saveProfile() {
    this.clear();
    this.auth.updateProfile(this.profileForm.getRawValue().fullName).subscribe({
      next: () => this.message.set('Profile updated'),
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  changePassword() {
    this.clear();
    this.auth.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.message.set('Password changed');
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  private clear() {
    this.message.set('');
    this.error.set('');
  }

  private fail(e: HttpErrorResponse) {
    this.error.set(errorMessage(e));
  }
}
