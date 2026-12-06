import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guards';

const login = () => import('./features/auth/login.component').then((m) => m.LoginComponent);
const register = () => import('./features/auth/register.component').then((m) => m.RegisterComponent);
const transactions = () =>
  import('./features/transactions/transactions.component').then((m) => m.TransactionsComponent);

export const routes: Routes = [
  { path: 'login', loadComponent: login, canActivate: [guestGuard] },
  { path: 'register', loadComponent: register, canActivate: [guestGuard] },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        data: { heading: 'Dashboard' },
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      // One component serves all three pages; `type` decides what it shows.
      { path: 'income', loadComponent: transactions, data: { type: 'INCOME', heading: 'Income' } },
      { path: 'expenses', loadComponent: transactions, data: { type: 'EXPENSE', heading: 'Expenses' } },
      { path: 'history', loadComponent: transactions, data: { heading: 'Transactions' } },
      {
        path: 'categories',
        data: { heading: 'Categories' },
        loadComponent: () =>
          import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        path: 'budgets',
        data: { heading: 'Budgets' },
        loadComponent: () => import('./features/budgets/budgets.component').then((m) => m.BudgetsComponent),
      },
      {
        path: 'reports',
        data: { heading: 'Reports' },
        loadComponent: () => import('./features/reports/reports.component').then((m) => m.ReportsComponent),
      },
      {
        path: 'profile',
        data: { heading: 'Settings' },
        loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
