import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InstitutionService } from '../../../../services/institution.service';

@Component({
  selector: 'app-admin-institution-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-3xl mx-auto">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/institutions" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">{{ isEditMode() ? 'Edit Institution' : 'Create Institution' }}</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Name -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Institution Name <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="name" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Code -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Institution Code <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="code" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Email -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Email <span class="text-rose-500">*</span></label>
              <input type="email" formControlName="email" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Phone -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="phone" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Address -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Address <span class="text-rose-500">*</span></label>
              <textarea formControlName="address" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
            </div>
            
            <!-- Description -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea formControlName="description" rows="4" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
            </div>
          </div>

          <div class="mt-8 pt-5 border-t border-gray-200 flex justify-end">
            <a routerLink="/admin/institutions" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none mr-3">
              Cancel
            </a>
            <button type="submit" [disabled]="form.invalid || submitting()" class="inline-flex justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
              @if (submitting()) {
                <i class="uil uil-spinner-alt animate-spin mr-2"></i> Saving...
              } @else {
                <i class="uil uil-save mr-2"></i> Save Institution
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminInstitutionFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private institutionService = inject(InstitutionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditMode = signal<boolean>(false);
  institutionId = signal<string | null>(null);
  submitting = signal<boolean>(false);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    code: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    description: ['']
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode.set(true);
        this.institutionId.set(id);
        this.loadInstitution(id);
      }
    });
  }

  loadInstitution(id: string) {
    this.institutionService.getAdminInstitutionView(id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const inst = res.data;
          this.form.patchValue({
            name: inst.name,
            code: inst.code,
            email: inst.email,
            phone: inst.phone,
            address: inst.address,
            description: inst.description || ''
          });
        }
      },
      error: (err) => console.error('Error loading institution', err)
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const formData = this.form.value;

    const request$ = this.isEditMode() && this.institutionId()
      ? this.institutionService.updateInstitution(this.institutionId()!, formData)
      : this.institutionService.createInstitution(formData);

    request$.subscribe({
      next: (res) => {
        if (res.success) {
          this.router.navigate(['/admin/institutions']);
        } else {
          console.error('Operation failed', res.message);
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error saving institution', err);
        this.submitting.set(false);
      }
    });
  }
}
