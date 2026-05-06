import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { FooterComponent } from "../../components/footer/footer.component";
import { contactInfo } from '../../data/data';
import { SafeUrlPipe } from '../../pipes/safe-url.pipe';
import { environment } from '../../../environments/environments';
import { PopupService } from '../../components/popup/popup.service';

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NavbarComponent,
    FooterComponent,
    // RouterLink removed - it wasn't being used
    SafeUrlPipe
  ],
  templateUrl: './contactus.component.html',
  styleUrl: './contactus.component.scss'
})
export class ContactusComponent {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private popup = inject(PopupService);

  readonly open = signal(false);
  readonly contactInfo = signal(contactInfo);
  readonly submitting = signal(false);

  readonly contactForm = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    subject: ['', [Validators.required]],
    message: ['', [Validators.required]],
  });

  // Add this method to handle phone link formatting
  getPhoneLink(): string {
    return 'tel:' + this.contactInfo().phone.replace(/[\s-]/g, '');
  }

  toggle(e: any) {
    e.preventDefault();
    this.open.update((value) => !value);
  }

  submitContactForm(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      this.popup.info('Please fill all required fields correctly.', 'Required fields');
      return;
    }

    this.submitting.set(true);
    this.http.post(`${environment.apiUrl}/user/contact/create`, this.contactForm.getRawValue()).subscribe({
      next: (res: any) => {
        this.submitting.set(false);
        if (res?.success === false) {
          this.popup.error(res?.message || 'Unable to send message. Please try again.', 'Error');
          return;
        }
        this.contactForm.reset();
        this.popup.success('Your message has been sent successfully.', 'Success');
      },
      error: () => {
        this.submitting.set(false);
        this.popup.error('Unable to send message. Please try again.', 'Error');
      },
    });
  }

  isInvalid(controlName: keyof typeof this.contactForm.controls): boolean {
    const control = this.contactForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }
}
