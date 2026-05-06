import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AdminService } from '../../../../services/admin.service';

@Component({
  selector: 'app-admin-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/administrators" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">Create Platform Admin</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="space-y-6">
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Full Name <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="name" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Username <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="username" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Password <span class="text-rose-500">*</span></label>
              <input type="password" formControlName="password" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Admin Type <span class="text-rose-500">*</span></label>
              <select formControlName="type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="ADMIN">Standard Admin</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
            </div>

            <div class="pt-5 border-t border-gray-200 flex justify-end">
              <a routerLink="/admin/administrators" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 mr-3">Cancel</a>
              <button type="submit" [disabled]="form.invalid || submitting()" class="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-medium disabled:opacity-50">
                @if (submitting()) {
                  <i class="uil uil-spinner-alt animate-spin mr-2"></i> Saving...
                } @else {
                  Save Admin
                }
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminFormComponent {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);
  private router = inject(Router);

  submitting = signal<boolean>(false);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    type: ['ADMIN', Validators.required]
  });

  onSubmit() {
    if (this.form.invalid) return;
    
    this.submitting.set(true);
    this.adminService.createAdmin(this.form.value).subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.router.navigate(['/admin/administrators']);
        } else {
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error creating admin', err);
        this.submitting.set(false);
      }
    });
  }
}
