
import { Component, signal, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { BackToHomeComponent } from "../../../components/back-to-home/back-to-home.component";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,

  imports: [
    RouterLink,
    BackToHomeComponent,
    ReactiveFormsModule,
    CommonModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  readonly heading = signal('Login');
  readonly actionLabel = signal('Login / Sign in');
  readonly rememberMe = signal(false);

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });
  loading = signal(false);
  errorMsg = signal('');

  toggleRemember() {
    this.rememberMe.update((value) => !value);
  }

  onSubmit() {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    const { username, password } = this.loginForm.value;

    // Detect if input is a phone number (only digits)
    const isPhone = /^\d+$/.test(username);
    const loginRequest = isPhone ? { phone: username, password } : { username, password };
    
    const loginMethod = isPhone ? this.authService.userLogin(loginRequest) : this.authService.signin(loginRequest);

    loginMethod.subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res && res.token) {
          // If numeric or doesn't have 'admin' in username, it's a student/user
          const role = !isPhone && (username === 'super_admin' || username.includes('admin')) ? 'admin' : 'user';
          this.authService.setToken(res.token, role);
          
          if (role === 'admin') {
            this.router.navigate(['/admin/dashboard']);
          } else {
            this.router.navigate(['/']);
          }
        } else {
          this.errorMsg.set(res.message || 'Login failed');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Login failed');
      }
    });
  }
}
