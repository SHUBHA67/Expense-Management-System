import { Component, OnInit, inject, model } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideArrowDownLeft, LucideArrowLeftRight, LucideArrowUpRight, LucideChartColumn, LucideDynamicIcon,
  LucideLayoutDashboard, LucidePiggyBank, LucideSettings, LucideTags, LucideWallet,
} from '@lucide/angular';
import { AuthService } from '../../core/auth.service';
import { APP_NAME } from '../../core/brand';
import { initials } from '../../core/utils';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, LucideWallet],
  template: `
    @if (open()) {
      <button type="button" class="backdrop d-lg-none" aria-label="Close menu" (click)="open.set(false)"></button>
    }
    <aside class="sidebar" [class.open]="open()">
      <div class="brand">
        <span class="brand-mark"><svg lucideWallet></svg></span>{{ name }}
      </div>
      <nav aria-label="Main">
        @for (link of links; track link.path) {
          <a class="side-link" [routerLink]="link.path" routerLinkActive="active"
             ariaCurrentWhenActive="page" (click)="open.set(false)">
            <svg [lucideIcon]="link.icon" [size]="19"></svg>{{ link.label }}
          </a>
        }
      </nav>
      <a class="side-user" routerLink="/profile" (click)="open.set(false)">
        <span class="avatar">{{ initials(auth.user()?.fullName) }}</span>
        <span class="text-truncate">
          <span class="d-block text-truncate fw-semibold">{{ auth.user()?.fullName }}</span>
          <span class="d-block text-truncate small">{{ auth.user()?.email }}</span>
        </span>
      </a>
    </aside>
  `,
})
export class SidebarComponent implements OnInit {
  auth = inject(AuthService);
  open = model(false);
  readonly name = APP_NAME;
  readonly initials = initials;
  readonly links = [
    { path: '/dashboard', label: 'Dashboard', icon: LucideLayoutDashboard },
    { path: '/history', label: 'Transactions', icon: LucideArrowLeftRight },
    { path: '/income', label: 'Income', icon: LucideArrowDownLeft },
    { path: '/expenses', label: 'Expenses', icon: LucideArrowUpRight },
    { path: '/categories', label: 'Categories', icon: LucideTags },
    { path: '/budgets', label: 'Budgets', icon: LucidePiggyBank },
    { path: '/reports', label: 'Reports', icon: LucideChartColumn },
    { path: '/profile', label: 'Settings', icon: LucideSettings },
  ];

  ngOnInit() {
    // After a page refresh only the token is stored, so fetch the user's details again.
    this.auth.profile().subscribe({ error: () => {} });
  }
}
