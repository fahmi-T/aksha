import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { StudentService } from '../../../../services/student.service';
import { CourseService } from '../../../../services/course.service';
import { MaterialService } from '../../../../services/material.service';

@Component({
  selector: 'app-admin-student-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-6xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/students" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">Student Management</h2>
      </div>

      @if (loading()) {
        <div class="py-10 text-center">
          <i class="uil uil-spinner-alt animate-spin text-3xl text-emerald-600"></i>
        </div>
      } @else if (student()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Left Col: Profile -->
          <div class="lg:col-span-1 space-y-6">
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
              <div class="text-center mb-4">
                <div class="h-24 w-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold text-3xl mx-auto">
                  {{ student().name ? student().name.charAt(0) : 'S' }}
                </div>
                <h3 class="mt-4 text-xl font-bold text-gray-900">{{ student().name }}</h3>
                <p class="text-sm text-gray-500">{{ student().email }}</p>
              </div>
              <div class="border-t border-gray-100 pt-4 space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">Phone:</span>
                  <span class="text-gray-900 font-medium">{{ student().phone || 'N/A' }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">Joined:</span>
                  <span class="text-gray-900 font-medium">{{ student().createdAt | date:'mediumDate' }}</span>
                </div>
              </div>
            </div>

            <!-- Quick Action: Update Expiry -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
              <h4 class="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wider">Access Control</h4>
              <form [formGroup]="expiryForm" (ngSubmit)="onUpdateExpiry()">
                <label class="block text-xs font-medium text-gray-500 mb-1">Set Course Expiry</label>
                <div class="flex space-x-2">
                  <input type="date" formControlName="expiry_date" class="flex-1 px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500">
                  <button type="submit" [disabled]="expiryForm.invalid" class="px-3 py-1.5 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-700">Update</button>
                </div>
              </form>
            </div>
          </div>

          <!-- Right Col: Courses & Assignments -->
          <div class="lg:col-span-2 space-y-6">
            
            <!-- Assignments Tabs -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
              <div class="border-b border-gray-200">
                <nav class="-mb-px flex">
                  <button (click)="activeTab.set('courses')" [class.border-emerald-500]="activeTab() === 'courses'" [class.text-emerald-600]="activeTab() === 'courses'" class="w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm">
                    Enrolled Courses
                  </button>
                  <button (click)="activeTab.set('assign')" [class.border-emerald-500]="activeTab() === 'assign'" [class.text-emerald-600]="activeTab() === 'assign'" class="w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm">
                    Assign Content
                  </button>
                </nav>
              </div>

              <div class="p-6">
                @if (activeTab() === 'courses') {
                  <div class="space-y-4">
                    @if (student().courses?.length > 0) {
                      @for (c of student().courses; track c.id) {
                        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <div class="flex items-center">
                            <div class="h-10 w-10 bg-blue-100 text-blue-600 rounded flex items-center justify-center mr-4">
                              <i class="uil uil-book-open"></i>
                            </div>
                            <div>
                              <h5 class="text-sm font-bold text-gray-900">{{ c.title }}</h5>
                              <p class="text-xs text-gray-500">Enrolled: {{ c.enrolled_at | date }}</p>
                            </div>
                          </div>
                          <button (click)="removeCourse(c.id)" class="text-rose-600 hover:text-rose-900">
                            <i class="uil uil-trash-alt"></i>
                          </button>
                        </div>
                      }
                    } @else {
                      <div class="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        No courses assigned.
                      </div>
                    }
                  </div>
                } @else {
                  <form [formGroup]="assignForm" (ngSubmit)="onAssign()">
                    <div class="space-y-4">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Select Content Type</label>
                        <select formControlName="type" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none">
                          <option value="COURSE">Course Access</option>
                          <option value="MATERIAL">Special Resource / PDF</option>
                        </select>
                      </div>

                      @if (assignForm.get('type')?.value === 'COURSE') {
                        <div>
                          <label class="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
                          <select formControlName="course_id" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none">
                            <option value="">-- Choose Course --</option>
                            @for (c of availableCourses(); track c.id) {
                              <option [value]="c.id">{{ c.title }}</option>
                            }
                          </select>
                        </div>
                      } @else {
                        <div>
                          <label class="block text-sm font-medium text-gray-700 mb-1">Select Material</label>
                          <select formControlName="material_id" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none">
                            <option value="">-- Choose Material --</option>
                            @for (m of availableMaterials(); track m.id) {
                              <option [value]="m.id">{{ m.title }} ({{ m.type }})</option>
                            }
                          </select>
                        </div>
                      }

                      <div class="pt-4">
                        <button type="submit" [disabled]="assignForm.invalid" class="w-full py-2 bg-emerald-600 text-white rounded-md font-medium hover:bg-emerald-700 transition-colors">
                          Assign to Student
                        </button>
                      </div>
                    </div>
                  </form>
                }
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class AdminStudentDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private materialService = inject(MaterialService);
  private fb = inject(FormBuilder);

  studentId = signal<string | null>(null);
  student = signal<any>(null);
  loading = signal<boolean>(true);
  activeTab = signal<'courses' | 'assign'>('courses');
  
  availableCourses = signal<any[]>([]);
  availableMaterials = signal<any[]>([]);

  expiryForm: FormGroup = this.fb.group({
    expiry_date: ['', Validators.required]
  });

  assignForm: FormGroup = this.fb.group({
    type: ['COURSE', Validators.required],
    course_id: [''],
    material_id: ['']
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.studentId.set(id);
        this.loadStudent();
        this.loadAvailableContent();
      }
    });

    this.assignForm.get('type')?.valueChanges.subscribe(type => {
      if (type === 'COURSE') {
        this.assignForm.get('course_id')?.setValidators(Validators.required);
        this.assignForm.get('material_id')?.clearValidators();
      } else {
        this.assignForm.get('material_id')?.setValidators(Validators.required);
        this.assignForm.get('course_id')?.clearValidators();
      }
      this.assignForm.get('course_id')?.updateValueAndValidity();
      this.assignForm.get('material_id')?.updateValueAndValidity();
    });
  }

  loadStudent() {
    this.loading.set(true);
    this.studentService.getStudentById(this.studentId()!).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.student.set(res.data);
          if (res.data.expiry_date) {
            this.expiryForm.patchValue({ expiry_date: res.data.expiry_date.split('T')[0] });
          }
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadAvailableContent() {
    this.courseService.getAdminCourseList(1).subscribe((res: any) => {
      if (res.success && res.data) this.availableCourses.set(res.data.courses || res.data);
    });
    this.materialService.getMaterialList(1).subscribe((res: any) => {
      if (res.success && res.data) this.availableMaterials.set(res.data.materials || res.data);
    });
  }

  onUpdateExpiry() {
    if (this.expiryForm.invalid) return;
    const data = {
      student_id: this.studentId(),
      expiry_date: this.expiryForm.value.expiry_date
    };
    this.studentService.updateExpiry(data).subscribe((res: any) => {
      if (res.success) alert('Expiry updated!');
    });
  }

  onAssign() {
    if (this.assignForm.invalid) return;
    const val = this.assignForm.value;
    const data = {
      student_id: this.studentId(),
      course_id: val.type === 'COURSE' ? val.course_id : null,
      material_id: val.type === 'MATERIAL' ? val.material_id : null
    };
    this.studentService.assignCourseOrMaterial(data).subscribe((res: any) => {
      if (res.success) {
        this.loadStudent();
        this.activeTab.set('courses');
        alert('Assigned successfully!');
      }
    });
  }

  removeCourse(courseId: string) {
    if (confirm('Are you sure you want to remove this course access?')) {
      const data = { student_id: this.studentId(), course_id: courseId };
      this.studentService.deleteStudentCourse(data).subscribe((res: any) => {
        if (res.success) this.loadStudent();
      });
    }
  }
}
