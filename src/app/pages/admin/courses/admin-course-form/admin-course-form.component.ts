import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CourseService } from '../../../../services/course.service';
import { CategoryService } from '../../../../services/category.service';

@Component({
  selector: 'app-admin-course-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-4xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/courses" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">{{ isEditMode() ? 'Edit Course' : 'Create Course' }}</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- Title -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Course Title <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="title" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Category -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Category <span class="text-rose-500">*</span></label>
              <select formControlName="category_id" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="" disabled>Select a category</option>
                @for (cat of categories(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>

            <!-- Type -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Course Type <span class="text-rose-500">*</span></label>
              <select formControlName="type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="offline">Offline / Classroom</option>
                <option value="online">Online / Video</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <!-- Price & Discount -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Price (₹) <span class="text-rose-500">*</span></label>
              <input type="number" formControlName="price" min="0" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>
            
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
              <input type="number" formControlName="discount" min="0" max="100" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Duration -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Duration <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="duration" placeholder="e.g. 10 Hours, 3 Months" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Expiry Duration -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Expiry Duration (Months)</label>
              <input type="number" formControlName="expiry_duration" min="1" placeholder="e.g. 12" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Short Description -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Short Description <span class="text-rose-500">*</span></label>
              <textarea formControlName="short_description" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
            </div>

            <!-- Full Description -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
              <textarea formControlName="description" rows="5" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
            </div>

            <!-- Image Upload -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-2">Course Thumbnail {{ isEditMode() ? '' : '(Required)' }}</label>
              <div class="flex items-center">
                <div class="flex-shrink-0 h-32 w-48 bg-gray-100 rounded border border-gray-300 flex items-center justify-center overflow-hidden">
                  @if (imagePreview()) {
                    <img [src]="imagePreview()" alt="Preview" class="h-full w-full object-cover">
                  } @else {
                    <i class="uil uil-image-upload text-4xl text-gray-400"></i>
                  }
                </div>
                <div class="ml-5">
                  <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" class="hidden">
                  <button type="button" (click)="fileInput.click()" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none">
                    Select Image
                  </button>
                  <p class="mt-2 text-xs text-gray-500">Ideal resolution 1200x800px. Up to 2MB.</p>
                </div>
              </div>
            </div>

            <!-- Status -->
            <div class="col-span-2 mt-2">
              <div class="flex items-center">
                <input type="checkbox" formControlName="status" id="status" class="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded">
                <label for="status" class="ml-2 block text-sm text-gray-900">
                  Active (Course is visible to students)
                </label>
              </div>
            </div>

          </div>

          <div class="mt-8 pt-5 border-t border-gray-200 flex justify-end">
            <a routerLink="/admin/courses" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none mr-3">
              Cancel
            </a>
            <button type="submit" [disabled]="form.invalid || submitting() || (!isEditMode() && !selectedFile())" class="inline-flex justify-center px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
              @if (submitting()) {
                <i class="uil uil-spinner-alt animate-spin mr-2"></i> Saving...
              } @else {
                <i class="uil uil-save mr-2"></i> Save Course
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminCourseFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private courseService = inject(CourseService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditMode = signal<boolean>(false);
  courseId = signal<string | null>(null);
  submitting = signal<boolean>(false);
  
  categories = signal<any[]>([]);
  selectedFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);

  form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    category_id: ['', Validators.required],
    type: ['online', Validators.required],
    price: [0, Validators.required],
    discount: [0],
    duration: ['', Validators.required],
    expiry_duration: [12],
    short_description: ['', Validators.required],
    description: [''],
    status: [true]
  });

  ngOnInit() {
    this.loadCategories();

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode.set(true);
        this.courseId.set(id);
        this.loadCourse(id);
      }
    });
  }

  loadCategories() {
    // Load all categories for the dropdown
    this.categoryService.getAdminCategories(1, '').subscribe(res => {
      if (res.success && res.data) {
        this.categories.set(res.data.categories || res.data || []);
      }
    });
  }

  loadCourse(id: string) {
    this.courseService.getAdminCourseById(id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const course = res.data;
          this.form.patchValue({
            title: course.title,
            category_id: course.category_id,
            type: course.type || 'online',
            price: course.price,
            discount: course.discount,
            duration: course.duration,
            expiry_duration: course.expiry_duration,
            short_description: course.short_description,
            description: course.description,
            status: course.status
          });

          if (course.image) {
            this.imagePreview.set(course.image);
          }
        }
      },
      error: (err) => console.error('Error loading course', err)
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
    const values = this.form.value;
    
    Object.keys(values).forEach(key => {
      formData.append(key, values[key]);
    });
    
    if (this.selectedFile()) {
      formData.append('image', this.selectedFile()!);
    }

    const request$ = this.isEditMode() && this.courseId()
      ? this.courseService.updateCourse(this.courseId()!, formData) // wait, update may not take FormData in the same way, or it might
      : this.courseService.createCourse(formData);

    request$.subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.router.navigate(['/admin/courses']);
        } else {
          console.error('Operation failed', res.message);
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error saving course', err);
        this.submitting.set(false);
      }
    });
  }
}
