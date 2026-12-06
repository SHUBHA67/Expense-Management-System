import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { SidebarComponent } from './shared/layout/sidebar.component';
import { TopbarComponent } from './shared/layout/topbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div [class.has-shell]="auth.isLoggedIn()">
      @if (auth.isLoggedIn()) {
        <app-sidebar [(open)]="menuOpen" />
      }
      <div class="app-main">
        @if (auth.isLoggedIn()) {
          <app-topbar (menu)="menuOpen.set(true)" />
        }
        <main class="app-content"><router-outlet /></main>
      </div>
    </div>
  `,
  host: { '(document:keydown.escape)': 'menuOpen.set(false)' },
})
export class App {
  auth = inject(AuthService);
  menuOpen = signal(false);
}
