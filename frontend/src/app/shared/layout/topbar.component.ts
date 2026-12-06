import { Component, ElementRef, OnInit, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import {
  LucideBell, LucideChevronDown, LucideLogOut, LucideMenu, LucideSearch, LucideSettings, LucideTriangleAlert,
} from '@lucide/angular';
import { filter, map, startWith, tap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Budget } from '../../core/models';
import { currentMonth, initials } from '../../core/utils';

@Component({
  selector: 'app-topbar',
  imports: [
    RouterLink, LucideBell, LucideChevronDown, LucideLogOut, LucideMenu, LucideSearch, LucideSettings,
    LucideTriangleAlert,
  ],
  host: {
    style: 'display: contents',
    '(document:click)': 'closeOnOutsideClick($event)',
    '(document:keydown.escape)': 'panel.set(null)',
  },
  template: `
    <header class="topbar">
      <button type="button" class="icon-btn menu-toggle" aria-label="Open menu" (click)="menu.emit()">
        <svg lucideMenu [size]="20"></svg>
      </button>
      <h1>{{ heading() }}</h1>

      <form class="search" role="search" (submit)="search($event, box.value)">
        <svg lucideSearch [size]="17"></svg>
        <input #box type="search" class="form-control" placeholder="Search transactions"
               aria-label="Search transactions">
      </form>

      <div class="popover-wrap">
        <button type="button" class="icon-btn" aria-label="Budget notifications"
                [attr.aria-expanded]="panel() === 'alerts'" (click)="toggle('alerts')">
          <svg lucideBell [size]="19"></svg>
          @if (alerts().length) { <span class="dot"></span> }
        </button>
        @if (panel() === 'alerts') {
          <div class="popover-panel">
            @for (b of alerts(); track b.id) {
              <a class="menu-item" routerLink="/budgets" (click)="panel.set(null)">
                <svg lucideTriangleAlert [size]="18" [class]="b.status === 'EXCEEDED' ? 'text-danger' : ''"></svg>
                <span>{{ b.categoryName }} budget: {{ b.percentUsed }}% used</span>
              </a>
            } @empty {
              <p class="small text-muted m-2">No budget warnings this month.</p>
            }
          </div>
        }
      </div>

      <div class="popover-wrap">
        <button type="button" class="btn d-flex align-items-center gap-1 p-0" aria-label="Account menu"
                [attr.aria-expanded]="panel() === 'user'" (click)="toggle('user')">
          <span class="avatar">{{ initials(auth.user()?.fullName) }}</span>
          <svg lucideChevronDown [size]="16"></svg>
        </button>
        @if (panel() === 'user') {
          <div class="popover-panel">
            <a class="menu-item" routerLink="/profile" (click)="panel.set(null)">
              <svg lucideSettings [size]="18"></svg>Settings
            </a>
            <button type="button" class="menu-item" (click)="auth.logout()">
              <svg lucideLogOut [size]="18"></svg>Logout
            </button>
          </div>
        }
      </div>
    </header>
  `,
})
export class TopbarComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private element = inject(ElementRef<HTMLElement>);

  menu = output<void>();
  panel = signal<'alerts' | 'user' | null>(null);
  alerts = signal<Budget[]>([]);
  readonly initials = initials;

  /** The `heading` of whichever route is currently open. */
  heading = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      tap(() => this.panel.set(null)),
      startWith(null),
      map(() => {
        let current = this.route.snapshot;
        while (current.firstChild) current = current.firstChild;
        return (current.data['heading'] as string) ?? '';
      }),
    ),
  );

  ngOnInit() {
    this.loadAlerts();
  }

  toggle(name: 'alerts' | 'user') {
    this.panel.set(this.panel() === name ? null : name);
    if (this.panel() === 'alerts') this.loadAlerts();
  }

  search(event: Event, term: string) {
    event.preventDefault();
    // `t` makes repeating the same search reload the results.
    this.router.navigate(['/history'], { queryParams: { search: term.trim(), t: Date.now() } });
  }

  closeOnOutsideClick(event: Event) {
    const path = event.composedPath();
    const wraps: HTMLElement[] = Array.from(this.element.nativeElement.querySelectorAll('.popover-wrap'));
    if (!wraps.some((w) => path.includes(w))) this.panel.set(null);
  }

  /** Notifications are the real budgets that are close to or over their limit. */
  private loadAlerts() {
    this.api.budgets(currentMonth()).subscribe({
      next: (b) => this.alerts.set(b.filter((x) => x.status !== 'OK')),
      error: () => this.alerts.set([]),
    });
  }
}
