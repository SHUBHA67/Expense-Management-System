import { Component, input } from '@angular/core';

/** Loading spinner and error message, reused by every page. */
@Component({
  selector: 'app-status',
  template: `
    @if (loading()) {
      <div class="text-center my-3" role="status">
        <div class="spinner-border text-primary"></div>
        <span class="visually-hidden">Loading</span>
      </div>
    }
    @if (error()) {
      <div class="alert alert-danger" role="alert">{{ error() }}</div>
    }
  `,
})
export class StatusComponent {
  loading = input(false);
  error = input('');
}
