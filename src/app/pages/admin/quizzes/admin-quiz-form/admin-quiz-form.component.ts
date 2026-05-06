import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { QuizService } from '../../../../services/quiz.service';
import { CourseService } from '../../../../services/course.service';
import { InstitutionService } from '../../../../services/institution.service';

@Component({
  selector: 'app-admin-quiz-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-3xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/quizzes" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">{{ isEditMode() ? 'Edit Quiz' : 'Create Quiz' }}</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- Title -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Quiz Title <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="title" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Quiz Type -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Quiz Type <span class="text-rose-500">*</span></label>
              <select formControlName="quiz_type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="GENERAL">General</option>
                <option value="COURSE">Course Specific</option>
                <option value="INSTITUTION">Institution Specific</option>
              </select>
            </div>

            <!-- Dynamic Target Field -->
            <div class="col-span-2 md:col-span-1">
              @if (form.get('quiz_type')?.value === 'COURSE') {
                <label class="block text-sm font-medium text-gray-700 mb-1">Target Course <span class="text-rose-500">*</span></label>
                <select formControlName="course_id" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                  <option value="">Select a Course</option>
                  @for (course of courses(); track course.id) {
                    <option [value]="course.id">{{ course.title }}</option>
                  }
                </select>
              } @else if (form.get('quiz_type')?.value === 'INSTITUTION') {
                <label class="block text-sm font-medium text-gray-700 mb-1">Target Institution <span class="text-rose-500">*</span></label>
                <select formControlName="institution_id" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                  <option value="">Select an Institution</option>
                  @for (inst of institutions(); track inst.id) {
                    <option [value]="inst.id">{{ inst.name }}</option>
                  }
                </select>
              }
            </div>

            <!-- Pass Mark & Duration -->
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Pass Mark (%) <span class="text-rose-500">*</span></label>
              <input type="number" formControlName="pass_mark" min="1" max="100" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>
            
            <div class="col-span-2 md:col-span-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Duration (mins) <span class="text-xs text-gray-500">(Optional)</span></label>
              <input type="number" formControlName="duration" min="0" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <!-- Description -->
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea formControlName="description" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
            </div>

          </div>

          <div class="mt-8 pt-5 border-t border-gray-200 flex justify-end">
            <a routerLink="/admin/quizzes" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none mr-3">
              Cancel
            </a>
            <button type="submit" [disabled]="form.invalid || submitting()" class="inline-flex justify-center px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
              @if (submitting()) {
                <i class="uil uil-spinner-alt animate-spin mr-2"></i> Saving...
              } @else {
                <i class="uil uil-save mr-2"></i> Save Quiz
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminQuizFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private quizService = inject(QuizService);
  private courseService = inject(CourseService);
  private institutionService = inject(InstitutionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditMode = signal<boolean>(false);
  quizId = signal<string | null>(null);
  submitting = signal<boolean>(false);
  
  courses = signal<any[]>([]);
  institutions = signal<any[]>([]);

  form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    quiz_type: ['GENERAL', Validators.required],
    course_id: [''],
    institution_id: [''],
    pass_mark: [50, [Validators.required, Validators.min(1), Validators.max(100)]],
    duration: [0]
  });

  ngOnInit() {
    this.loadDependencies();

    // Listen to type changes to require proper IDs
    this.form.get('quiz_type')?.valueChanges.subscribe(type => {
      if (type === 'COURSE') {
        this.form.get('course_id')?.setValidators(Validators.required);
        this.form.get('institution_id')?.clearValidators();
      } else if (type === 'INSTITUTION') {
        this.form.get('institution_id')?.setValidators(Validators.required);
        this.form.get('course_id')?.clearValidators();
      } else {
        this.form.get('course_id')?.clearValidators();
        this.form.get('institution_id')?.clearValidators();
      }
      this.form.get('course_id')?.updateValueAndValidity();
      this.form.get('institution_id')?.updateValueAndValidity();
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode.set(true);
        this.quizId.set(id);
        // We'd load quiz details here if there was a robust GET /admin/quiz/view/:id
        // We'll mock it passing through if user clicked Edit, or they rely on refilling
      }
    });
  }

  loadDependencies() {
    // Load courses
    this.courseService.getAdminCourseList(1).subscribe(res => {
      if (res.success && res.data) {
        this.courses.set(res.data.courses || res.data || []);
      }
    });

    // Load institutions
    this.institutionService.getAdminInstitutionList(1).subscribe(res => {
      if (res.success && res.data) {
        this.institutions.set(res.data.institutions || []);
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const payload = this.form.value;

    const request$ = this.isEditMode() && this.quizId()
      ? this.quizService.editQuiz({ ...payload, id: this.quizId() })
      : this.quizService.createQuiz(payload);

    request$.subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.router.navigate(['/admin/quizzes']);
        } else {
          console.error('Operation failed', res.message);
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error saving quiz', err);
        this.submitting.set(false);
      }
    });
  }
}
