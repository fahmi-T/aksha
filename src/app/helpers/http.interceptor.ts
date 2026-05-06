import { HttpInterceptorFn, HttpRequest, HttpEvent, HttpResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { catchError, tap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { PopupService } from '../components/popup/popup.service';

const PUBLIC_URL_PATTERNS = [
  '/user/create_user',
  '/user/sign_up',
  '/user/login',
  '/admin/login',
  '/user/verify_user',
  '/user/verify_otp',
  '/user/category/list',
  '/user/category/view',
  '/user/quiz/list',
  '/user/quiz/view_by_id',
  '/user/quiz/question_list',
  '/user/quiz/result',
  '/user/course/list_all',
  '/user/course/view',
  '/user/events/list',
  '/user/events/view',
  '/user/institution/list',
  '/user/institution/view',
  '/user/institution/tutors',
  '/user/contact/create',
  '/user/properties/list',
  '/user/properties/view_property',
];

const PROTECTED_ROUTES = [
  '/profile',
  '/courses-list',
];

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const isBrowser = isPlatformBrowser(platformId);
  const popup = inject(PopupService);

  let token = authService.getToken();
  if (!token && isBrowser) {
    const stored = localStorage.getItem('token');
    if (stored) {
      authService.restoreToken(stored);
      token = stored;
    }
  }

  const shouldSkipAuth = PUBLIC_URL_PATTERNS.some(pattern =>
    req.url.includes(pattern) ||
    req.urlWithParams.includes(pattern) ||           
    req.urlWithParams.startsWith(pattern + '?')   
  );

  let modifiedReq = req;
  if (token && !shouldSkipAuth) {
    modifiedReq = req.clone({
      setHeaders: {
        Authorization: `${token}`   // ← Always use Bearer prefix!
      }
    });
  }

  return next(modifiedReq).pipe(
    tap((event: HttpEvent<any>) => {
      const currentRoute = router.url.split('?')[0];
      const needsAuth = PROTECTED_ROUTES.includes(currentRoute);

      if (event instanceof HttpResponse && needsAuth) {
        const body = event.body as any;
         
        if (body?.message?.toLowerCase().includes('authorization')) {
          if (isBrowser) {
            authService.logout();
            // router.navigate(['/']);
          }
        }
        if (body?.message === "Authorization is required for this action") {
          if (isPlatformBrowser(platformId)) {
            authService.logout();
          }
        }
        if (body?.message === 'Invalid user.') {
          if (isPlatformBrowser(platformId)) {
            authService.logout();
            popup.info('Please login for further proccess', 'Info!')
          }
        }
      }
    }),
    catchError((error) => {
      if (isBrowser && [401, 403, 0].includes(error.status)) {
        authService.logout();
        router.navigate(['/'], {
          queryParams: { returnUrl: router.url }
        });
      }
      return throwError(() => error);
    })
  );
};
