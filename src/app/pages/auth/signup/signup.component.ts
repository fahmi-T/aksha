import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { BackToHomeComponent } from '../../../components/back-to-home/back-to-home.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    BackToHomeComponent
  ],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {

  readonly heading = signal('Signup');
  readonly actionLabel = signal('Register');
  readonly acceptTerms = signal(false);

  form = {
    firstName: '',
    secondName: '',
    email: '',
    phone: ''
  };

  constructor(private authService: AuthService) {}

  toggleAccepted(): void {
    this.acceptTerms.update(value => !value);
  }

  onSubmit(): void {
    if (!this.acceptTerms()) {
      alert('Please accept terms and conditions');
      return;
    }

    const payload = {
      code: '',
      mob: this.form.phone,
      email: this.form.email,
      full_name: `${this.form.firstName} ${this.form.secondName}`
    };

    this.authService.singup(payload).subscribe({
      next: (res) => {
        console.log('Signup success:', res);
      },
      error: (err) => {
        console.error('Signup failed:', err);
      }
    });
  }
}
