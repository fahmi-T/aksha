import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MaterialService } from '../../../../services/material.service';
import { CourseService } from '../../../../services/course.service';

@Component({
  selector: 'app-admin-material-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-2xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/materials" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">Add Course Material</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="space-y-6">
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Title <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="title" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Course <span class="text-rose-500">*</span></label>
              <select formControlName="course_id" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="">Select a Course</option>
                @for (course of courses(); track course.id) {
                  <option [value]="course.id">{{ course.title }}</option>
                }
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Type <span class="text-rose-500">*</span></label>
              <select formControlName="type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="PDF">PDF Document</option>
                <option value="LINK">External Link / Website</option>
                <option value="VIDEO">Video Reference</option>
              </select>
            </div>

            @if (form.get('type')?.value === 'LINK' || form.get('type')?.value === 'VIDEO') {
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">URL <span class="text-rose-500">*</span></label>
                <input type="url" formControlName="link" placeholder="https://..." class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
            } @else {
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Upload PDF <span class="text-rose-500">*</span></label>
                <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-emerald-400 transition-colors cursor-pointer relative">
                  <div class="space-y-1 text-center">
                    <i class="uil uil-file-upload text-3xl text-gray-400"></i>
                    <div class="flex text-sm text-gray-600">
                      <span class="relative cursor-pointer bg-white rounded-md font-medium text-emerald-600 hover:text-emerald-500">
                        {{ selectedFileName() || 'Upload a file' }}
                      </span>
                    </div>
                    <p class="text-xs text-gray-500">PDF up to 10MB</p>
                  </div>
                  <input type="file" (change)="onFileSelected($event)" accept=".pdf" class="absolute inset-0 opacity-0 cursor-pointer">
                </div>
              </div>
            }

            <div class="pt-5 border-t border-gray-200 flex justify-end">
              <a routerLink="/admin/materials" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 mr-3">Cancel</a>
              <button type="submit" [disabled]="form.invalid || submitting()" class="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-medium disabled:opacity-50">
                @if (submitting()) {
                  <i class="uil uil-spinner-alt animate-spin mr-2"></i> Saving...
                } @else {
                  Save Material
                }
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminMaterialFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private materialService = inject(MaterialService);
  private courseService = inject(CourseService);
  private router = inject(Router);

  courses = signal<any[]>([]);
  submitting = signal<boolean>(false);
  selectedFile = signal<File | null>(null);
  selectedFileName = signal<string>('');

  form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    course_id: ['', Validators.required],
    type: ['PDF', Validators.required],
    link: ['']
  });

  ngOnInit() {
    this.courseService.getAdminCourseList(1).subscribe(res => {
      if (res.success && res.data) {
        this.courses.set(res.data.courses || res.data || []);
      }
    });

    this.form.get('type')?.valueChanges.subscribe(type => {
      if (type === 'LINK' || type === 'VIDEO') {
        this.form.get('link')?.setValidators([Validators.required]);
      } else {
        this.form.get('link')?.clearValidators();
      }
      this.form.get('link')?.updateValueAndValidity();
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
      this.selectedFileName.set(file.name);
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    
    this.submitting.set(true);
    const formData = new FormData();
    const val = this.form.value;
    
    formData.append('title', val.title);
    formData.append('course_id', val.course_id);
    formData.append('type', val.type);
    
    if (val.type === 'PDF' && this.selectedFile()) {
      formData.append('note_file', this.selectedFile()!);
    } else if (val.link) {
      formData.append('link', val.link);
    }

    this.materialService.createMaterial(formData).subscribe({
      next: (res) => {
        if (res.success) {
          this.router.navigate(['/admin/materials']);
        } else {
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error saving material', err);
        this.submitting.set(false);
      }
    });
  }
}
