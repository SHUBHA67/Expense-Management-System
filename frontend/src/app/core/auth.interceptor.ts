import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_URL } from './utils';

/** Adds the JWT to every API request and logs out if the server rejects it. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const isProtected = request.url.startsWith(API_URL) && !request.url.startsWith(`${API_URL}/auth/`);
  const token = auth.token();

  if (isProtected && token) {
    request = request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (isProtected && error.status === 401) auth.logout();
      return throwError(() => error);
    }),
  );
};
