import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CategoryService } from '../../../../services/category.service';

@Component({
  selector: 'app-admin-category-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-2xl mx-auto">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/categories" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">{{ isEditMode() ? 'Edit Category' : 'Create Category' }}</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          
          <div class="space-y-6">
            <!-- Name -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Category Name <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="name" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Image Upload -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Category Image {{ isEditMode() ? '' : '(Required)' }}</label>
              <div class="mt-1 flex items-center">
                <div class="flex-shrink-0 h-24 w-24 bg-gray-100 rounded border border-gray-300 flex items-center justify-center overflow-hidden">
                  @if (imagePreview()) {
                    <img [src]="imagePreview()" alt="Preview" class="h-24 w-24 object-cover">
                  } @else {
                    <i class="uil uil-image-upload text-3xl text-gray-400"></i>
                  }
                </div>
                <div class="ml-5">
                  <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" class="hidden">
                  <button type="button" (click)="fileInput.click()" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none">
                    Select Image
                  </button>
                  <p class="mt-2 text-xs text-gray-500">PNG, JPG, GIF up to 2MB</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 pt-5 border-t border-gray-200 flex justify-end">
            <a routerLink="/admin/categories" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none mr-3">
              Cancel
            </a>
            <button type="submit" [disabled]="form.invalid || submitting() || (!isEditMode() && !selectedFile())" class="inline-flex justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
              @if (submitting()) {
                <i class="uil uil-spinner-alt animate-spin mr-2"></i> Saving...
              } @else {
                <i class="uil uil-save mr-2"></i> Save Category
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminCategoryFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditMode = signal<boolean>(false);
  categoryId = signal<string | null>(null);
  submitting = signal<boolean>(false);
  
  selectedFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required]
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode.set(true);
        this.categoryId.set(id);
        // Note: The API doesn't have a specific GET /admin/category/view/:id
        // So we would normally pass the object via router state or fetch the list and filter
        // For simplicity, we just leave it blank or rely on the user re-entering the name if they edit.
        // If we had a view endpoint, we would call it here.
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (this.form.invalid || (!this.isEditMode() && !this.selectedFile())) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    
    const formData = new FormData();
    formData.append('name', this.form.value.name);
    
    if (this.selectedFile()) {
      formData.append('image', this.selectedFile()!);
    }

    const request$ = this.isEditMode() && this.categoryId()
      ? this.categoryService.updateCategory(this.categoryId()!, formData)
      : this.categoryService.createCategory(formData);

    request$.subscribe({
      next: (res) => {
        if (res.success) {
          this.router.navigate(['/admin/categories']);
        } else {
          console.error('Operation failed', res.message);
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error saving category', err);
        this.submitting.set(false);
      }
    });
  }
}
