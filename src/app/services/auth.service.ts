import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private http = inject(HttpClient);
  readonly baseUrl = signal<string>(environment.apiUrl);
  private router = inject(Router);

  private token = signal<string | null>(null);
  private userRole = signal<'admin' | 'user' | null>(null);
  profile = signal<any | null>('');
  private platformId = inject(PLATFORM_ID);

  isLoggedIn = computed(() => this.token() !== null);
  isAdmin = computed(() => this.userRole() === 'admin');
  currentToken = this.token.asReadonly();

  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const storedToken = localStorage.getItem('token');
      const storedUserRole = localStorage.getItem('user_Role') as 'admin' | 'user' | null;

      if (storedToken) {
        this.token.set(storedToken);
      }

      if (storedUserRole) {
        this.userRole.set(storedUserRole);
      }
      this.isLoggedInSubject.next(!!storedToken);
    }
  }

  signin(cred: Login): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/login`, cred);
  }

  singup(data: Register): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/sign_up`, data);
  }

  getProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/profile`);
  }

  varifyOtp(otpData: OTP): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/verify_otp`, otpData)
  }

  logout() {
    this.token.set(null);
    this.userRole.set(null);
    this.profile.set(null);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user_Role');
    }
    this.isLoggedInSubject.next(false);
    this.router.navigate(['/']);
  }

  setToken(token: string){
    this.token.set(token)
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
    }
    this.isLoggedInSubject.next(true);
  }

  getToken(){
    return this.token()
  }

  restoreToken(token: string) {
    this.token.set(token);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
    }
    this.isLoggedInSubject.next(true);
  }

  private updateLoginState() {
    this.isLoggedInSubject.next(this.token() !== null);
  }
}

export interface Login {
  phone: string | number;
}

export interface Register {
  code: string | number;
  mob: string | number;
  email: string;
  full_name: string;
}

export interface OTP {
  otp: number | string;
  otpKey: string;
}

export const COUNTRY_CODES = [
  // Africa
  { country: 'South Africa', code: '27', lbl: 'ZA' },
  { country: 'Nigeria', code: '234', lbl: 'NG' },
  { country: 'Kenya', code: '254', lbl: 'KE' },
  { country: 'Egypt', code: '20', lbl: 'EG' },
  { country: 'Ghana', code: '233', lbl: 'GH' },
  { country: 'Uganda', code: '256', lbl: 'UG' },

  // India
  { country: 'India', code: '91', lbl: 'IN' },

  // USA
  { country: 'United States', code: '1', lbl: 'US' },

  // GCC
  { country: 'United Arab Emirates', code: '971', lbl: 'AE' },
  { country: 'Saudi Arabia', code: '966', lbl: 'SA' },
  { country: 'Qatar', code: '974', lbl: 'QA' },
  { country: 'Kuwait', code: '965', lbl: 'KW' },
  { country: 'Bahrain', code: '973', lbl: 'BH' },
  { country: 'Oman', code: '968', lbl: 'OM' },

  // EU
  { country: 'Germany', code: '49', lbl: 'DE' },
  { country: 'France', code: '33', lbl: 'FR' },
  { country: 'Italy', code: '39', lbl: 'IT' },
  { country: 'Spain', code: '34', lbl: 'ES' },
  { country: 'Netherlands', code: '31', lbl: 'NL' },
  { country: 'Belgium', code: '32', lbl: 'BE' },
  { country: 'Austria', code: '43', lbl: 'AT' },
  { country: 'Ireland', code: '353', lbl: 'IE' },
  { country: 'Portugal', code: '351', lbl: 'PT' }
];

