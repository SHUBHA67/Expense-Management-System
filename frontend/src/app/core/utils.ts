import { HttpErrorResponse } from '@angular/common/http';

/** Change this if your backend runs somewhere else. */
export const API_URL = 'http://localhost:8080/api';

/** Today in the user's own time zone (toISOString() would give the UTC date). */
export function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const currentMonth = (): string => today().slice(0, 7);

export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Cannot reach the server. Is the backend running on port 8080?';
  }
  const fields = Object.entries(error.error?.fieldErrors ?? {})
    .map(([name, message]) => `${name}: ${message}`)
    .join(', ');
  const message = error.error?.message ?? 'Something went wrong';
  return fields ? `${message} (${fields})` : message;
}

/** "Asha Rao" becomes "AR". */
export function initials(name: string | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

/** Percentage change, or null when there is nothing to compare with. */
export function percentChange(current: number, previous: number | undefined): number | null {
  if (!previous) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}
