import {
  Component,
  signal,
  computed,
  effect,
  inject,
  viewChild,
  PLATFORM_ID
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { PopupButton, PopupService } from '../popup/popup.service';
import { AuthService, Login, COUNTRY_CODES, OTP } from '../../services/auth.service';
import { Observable } from 'rxjs';


type AuthView = 'login' | 'signup' | 'otp';

@Component({
  selector: 'app-auth-drawer',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-drawer.component.html',
  styleUrl: './auth-drawer.component.scss',
})
export class AuthDrawerComponent {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private popup = inject(PopupService);
  private platformId = inject(PLATFORM_ID);

  drawerOpen = signal(false);
  currentView = signal<AuthView>('login');

  otpLength = 4;
  otp = signal<string[]>(Array(this.otpLength).fill(''));
  otpKey = signal<string | null>(null)

  otpValue = computed(() => this.otp().join(''));
  otpValid = computed(() => this.otpValue().length === this.otpLength);

  countries = signal<any[]>(COUNTRY_CODES);

  isLoggin = signal<boolean>(false);

  loginForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{6,11}$/)]]
  });
  
  signupForm = this.fb.group({
    fName: ['', Validators.required],
    sName: [''],
    email: ['', [Validators.required, Validators.email]],
    code: ['256'],
    mob: ['', [Validators.required, Validators.pattern(/^[6-9]\d{6,11}$/)]]
  });

  loginStatus = toSignal(this.loginForm.statusChanges, {
    initialValue: this.loginForm.status
  });

  signupStatus = toSignal(this.signupForm.statusChanges, {
    initialValue: this.signupForm.status
  });

  isLoginValid = computed(() => this.loginStatus() === 'VALID');
  isSignupValid = computed(() => this.signupStatus() === 'VALID');

  constructor() {
    // effectCloseOnOtpSuccess = 
    effect(() => {
      if (this.otpValid()) {
        // Simulate OTP verification success
        // setTimeout(() => this.closeDrawer(), 400);
      }
    });
  }

  ngOnInit(): void {
    this.signupForm.patchValue({
      code: '256'
    })
  }

  openLogin() {
    this.currentView.set('login');
    this.drawerOpen.set(true);
    this.lockScroll();
  }

  openSignup() {
    this.currentView.set('signup');
    this.drawerOpen.set(true);
    this.lockScroll();
  }

  openOtp() {
    this.currentView.set('otp');
    this.drawerOpen.set(true);
    this.lockScroll();
  }

  navToSignUp() {
    this.closeDrawer();
    setTimeout(() => {this.openSignup() },500)
  }

  navToSignIn() {
    this.closeDrawer();
    setTimeout(() => {this.openLogin() },500)
  }

  closeDrawer() {
    this.drawerOpen.set(false);
    this.resetState();
    this.unlockScroll();
  }

   private lockScroll() {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
  }

  private unlockScroll() {
    document.body.style.overflow = '';
    document.body.style.height = '';
  }

  submitLogin() {
    if (this.isLoginValid()) {
      const cred = this.loginForm.value;
      this.signIn(cred);
    }
    // this.popup.success('Operation completed successfully!','Success');

  }

  submitSignup() {
    if (this.isSignupValid()) {
      // this.currentView.set('otp');
      const formValues = this.signupForm.value
      const data = {
        full_name: (formValues.fName + ' ' + formValues.sName).trim(),
        code: formValues.code,
        mob: formValues.mob,
        email: formValues.email
      }

      this.signUp(data);
    }
  }

  updateOtp(index: number, value: string) {
    const updated = [...this.otp()];
    updated[index] = value.slice(-1);
    this.otp.set(updated);
  }

  resetOtp() {
    this.otp.set(Array(this.otpLength).fill(''));
  }

  resetState() {
    this.resetOtp();
    this.loginForm.reset();
    this.signupForm.reset();
    this.currentView.set('login');
    this.otpKey.set(null);
    this.otp.set(['','','',''])
  }

  signIn(cred: any) {
    this.closeDrawer()
    this.authService.signin(cred).subscribe({
      next: (res: any) => {
        if (res.success) {
          const receivedOtp = res.data.otp;
          this.otpKey.set(res.data.otpKey);
          this.otp.set(
            receivedOtp
            .toString()
            .split("")
          );
          this.currentView.set('otp');
          this.lockScroll();
          this.openOtp();
        } else {
          const buttons: PopupButton[] = [
            {
              text: 'Ok',
              handler: () => {
                this.popup.close(); 
              },
              class: 'inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-500 sm:ml-3 sm:w-auto'
            },
            {
              text: 'Cancel',
              handler: () => 
                this.popup.close(),
              class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
            }
          ];
          this.popup.error(res.message, 'Error!', buttons);
        }
      }
    })
  }

  signUp(data: any) {
    this.closeDrawer();
    this.authService.singup(data).subscribe({
      next: (res: any) => {
        if (res.success) {
          const receivedOtp = res.data.otp;
          this.otpKey.set(res.data.otpKey);
          this.otp.set(
            receivedOtp
            .toString()
            .split("")
          );
          this.openOtp();
          const buttons: PopupButton[] = [
            {
              text: 'Ok',
              handler: () => {
                this.currentView.set('otp');
                this.lockScroll();
                this.popup.close(); 
              },
              class: 'inline-flex w-full justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-500 sm:ml-3 sm:w-auto'
            },
            {
              text: 'Cancel',
              handler: () => this.popup.close(),
              class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
            }
          ];
          this.popup.success(res.message, 'Success!', buttons)
        } else {
          const buttons: PopupButton[] = [
            {
              text: 'Ok',
              handler: () => {
                this.popup.close(); 
              },
              class: 'inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-500 sm:ml-3 sm:w-auto'
            },
            {
              text: 'Cancel',
              handler: () => this.popup.close(),
              class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
            }
          ];
          this.popup.error(res.message, 'Error!', buttons);
        }
      }
    })
  }

  get phone() {
    return this.loginForm.get('phone')!;
  }

  onOtpInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(-1);

    // Update OTP signal
    const updated = [...this.otp()];
    updated[index] = value;
    this.otp.set(updated);

    // Move to next input automatically
    if (value && index < this.otpLength - 1) {
      const next = input.nextElementSibling as HTMLInputElement | null;
      next?.focus();
    }
  }

  onOtpKeydown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;

    if (event.key === 'Backspace' && !input.value && index > 0) {
      const prev = input.previousElementSibling as HTMLInputElement | null;
      prev?.focus();
    }
  }

  varifyOtp() {
    let otp = this.otp().join("")
    const otpDAta: any = {
      otp: otp,
      otpKey: this.otpKey()
    }
    this.authService.varifyOtp(otpDAta).subscribe({
      next: (res: any) => {
        if (res.success) {
          const buttons: PopupButton[] = [
            {
              text: 'Ok',
              handler: () => {
                this.popup.close(); 
                this.closeDrawer();
              },
              class: 'inline-flex w-full justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-500 sm:ml-3 sm:w-auto'
            },
            {
              text: 'Cancel',
              handler: () => this.popup.close(),
              class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
            }
          ];
          this.popup.success(res.message, 'Success!', buttons);
          this.isLoggin.set(true);
          this.authService.setToken(res.data.key);
          this.unlockScroll();
          if(isPlatformBrowser(this.platformId)) {
            localStorage.setItem('token', res.data.key);
          }
        } else {
          this.popup.error(res.message, 'Error!');
        }
      }
    })
  }

}
