import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthResponse, User } from './models';
import { API_URL } from './utils';

const TOKEN_KEY = 'expense_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  /** A signal, so the navbar updates as soon as login state changes. */
  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  /** Shown in the sidebar and top bar. */
  readonly user = signal<User | null>(null);

  register(body: { fullName: string; email: string; password: string }) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, body).pipe(tap((r) => this.save(r)));
  }

  login(body: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, body).pipe(tap((r) => this.save(r)));
  }

  profile() {
    return this.http.get<User>(`${API_URL}/users/me`).pipe(tap((u) => this.user.set(u)));
  }

  updateProfile(fullName: string) {
    return this.http
      .put<User>(`${API_URL}/users/me`, { fullName })
      .pipe(tap((u) => this.user.set(u)));
  }

  changePassword(body: { currentPassword: string; newPassword: string }) {
    return this.http.put<void>(`${API_URL}/users/me/password`, body);
  }

  /** True only if there is a token and its expiry time is still in the future. */
  isLoggedIn(): boolean {
    const token = this.token();
    if (!token) return false;
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  private save(response: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, response.token);
    this.token.set(response.token);
    this.user.set(response.user);
  }
}
