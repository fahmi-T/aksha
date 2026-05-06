import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CourseService } from '../../../../services/course.service';

@Component({
  selector: 'app-admin-course-modules',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-5xl mx-auto mb-10">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center">
          <a routerLink="/admin/courses" class="text-gray-500 hover:text-emerald-600 mr-3">
            <i class="uil uil-arrow-left text-xl"></i>
          </a>
          <h2 class="text-2xl font-semibold text-gray-700">Course Curriculum</h2>
        </div>
        <button (click)="openModuleModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Add Module
        </button>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        @if (loading()) {
          <div class="py-10 text-center text-gray-500">
            <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
            <p class="mt-2">Loading curriculum...</p>
          </div>
        } @else if (modules().length === 0) {
          <div class="py-10 text-center text-gray-500 bg-gray-50 rounded border border-dashed border-gray-300">
            <i class="uil uil-layer-group text-3xl text-gray-300"></i>
            <p class="mt-2">No modules found for this course.</p>
            <button (click)="openModuleModal()" class="mt-4 px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-md">
              Create First Module
            </button>
          </div>
        } @else {
          <div class="space-y-4">
            @for (module of modules(); track module.id) {
              <div class="border border-gray-200 rounded-lg overflow-hidden">
                <!-- Module Header -->
                <div class="bg-gray-50 p-4 flex justify-between items-center border-b border-gray-200">
                  <div class="flex items-center">
                    <i class="uil uil-folder text-emerald-600 text-xl mr-3"></i>
                    <div>
                      <h3 class="text-lg font-medium text-gray-900">{{ module.name }}</h3>
                      <p class="text-xs text-gray-500">{{ module.description || 'No description' }}</p>
                    </div>
                  </div>
                  <div class="flex space-x-2">
                    <button (click)="openSessionModal(module.id)" class="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded text-sm font-medium border border-blue-200">
                      <i class="uil uil-plus mr-1"></i> Session
                    </button>
                    <button (click)="openModuleModal(module)" class="p-1 text-gray-500 hover:text-blue-600">
                      <i class="uil uil-edit"></i>
                    </button>
                    <button (click)="deleteModule(module.id)" class="p-1 text-gray-500 hover:text-rose-600">
                      <i class="uil uil-trash-alt"></i>
                    </button>
                  </div>
                </div>

                <!-- Sessions List -->
                <div class="p-4 bg-white">
                  @if (module.sessions && module.sessions.length > 0) {
                    <ul class="space-y-2">
                      @for (session of module.sessions; track session.id; let idx = $index) {
                        <li class="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-100 hover:bg-gray-100 transition-colors">
                          <div class="flex items-center">
                            <i class="uil uil-play-circle text-gray-400 mr-3 text-lg"></i>
                            <div>
                              <p class="text-sm font-medium text-gray-800">Session {{ idx + 1 }}: {{ session.title }}</p>
                              <div class="text-xs text-gray-500 flex space-x-3 mt-1">
                                <span *ngIf="session.duration"><i class="uil uil-clock"></i> {{ session.duration }} mins</span>
                                <span *ngIf="session.free_preview" class="text-green-600"><i class="uil uil-eye"></i> Free Preview</span>
                              </div>
                            </div>
                          </div>
                          <div class="flex space-x-2 opacity-70 hover:opacity-100">
                            <button (click)="openSessionModal(module.id, session)" class="p-1 text-gray-500 hover:text-blue-600">
                              <i class="uil uil-edit"></i>
                            </button>
                            <button (click)="deleteSession(session.id)" class="p-1 text-gray-500 hover:text-rose-600">
                              <i class="uil uil-trash-alt"></i>
                            </button>
                          </div>
                        </li>
                      }
                    </ul>
                  } @else {
                    <p class="text-sm text-gray-500 italic py-2">No sessions in this module.</p>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <!-- Module Modal -->
    @if (showModuleModal()) {
      <div class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
          <div class="flex justify-between items-center p-4 border-b">
            <h3 class="text-lg font-medium text-gray-900">{{ editModuleId() ? 'Edit Module' : 'Create Module' }}</h3>
            <button (click)="closeModals()" class="text-gray-400 hover:text-gray-500">
              <i class="uil uil-times text-xl"></i>
            </button>
          </div>
          <form [formGroup]="moduleForm" (ngSubmit)="saveModule()">
            <div class="p-4 space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Module Name <span class="text-rose-500">*</span></label>
                <input type="text" formControlName="name" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea formControlName="description" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
              </div>
            </div>
            <div class="p-4 border-t bg-gray-50 flex justify-end space-x-2 rounded-b-lg">
              <button type="button" (click)="closeModals()" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
              <button type="submit" [disabled]="moduleForm.invalid || submitting()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-medium disabled:opacity-50">
                {{ submitting() ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Session Modal -->
    @if (showSessionModal()) {
      <div class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
          <div class="flex justify-between items-center p-4 border-b">
            <h3 class="text-lg font-medium text-gray-900">{{ editSessionId() ? 'Edit Session' : 'Create Session' }}</h3>
            <button (click)="closeModals()" class="text-gray-400 hover:text-gray-500">
              <i class="uil uil-times text-xl"></i>
            </button>
          </div>
          <form [formGroup]="sessionForm" (ngSubmit)="saveSession()">
            <div class="p-4 space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Session Title <span class="text-rose-500">*</span></label>
                <input type="text" formControlName="title" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Video Source <span class="text-rose-500">*</span></label>
                <select formControlName="source" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                  <option value="vimeo">Vimeo</option>
                  <option value="youtube">YouTube</option>
                  <option value="local">Local Upload</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Video URL / Key <span class="text-rose-500">*</span></label>
                <input type="text" formControlName="url" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Duration (mins)</label>
                  <input type="number" formControlName="duration" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                </div>
                <div class="flex items-center pt-6">
                  <input type="checkbox" formControlName="free_preview" id="free_preview" class="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded">
                  <label for="free_preview" class="ml-2 block text-sm text-gray-900">
                    Free Preview
                  </label>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea formControlName="description" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
              </div>
            </div>
            <div class="p-4 border-t bg-gray-50 flex justify-end space-x-2 rounded-b-lg">
              <button type="button" (click)="closeModals()" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
              <button type="submit" [disabled]="sessionForm.invalid || submitting()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-medium disabled:opacity-50">
                {{ submitting() ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class AdminCourseModulesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private courseService = inject(CourseService);
  private route = inject(ActivatedRoute);

  courseId = signal<string | null>(null);
  modules = signal<any[]>([]);
  loading = signal<boolean>(true);
  submitting = signal<boolean>(false);

  // Modal states
  showModuleModal = signal<boolean>(false);
  editModuleId = signal<string | null>(null);
  
  showSessionModal = signal<boolean>(false);
  activeModuleId = signal<string | null>(null);
  editSessionId = signal<string | null>(null);

  moduleForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: ['']
  });

  sessionForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    source: ['vimeo', Validators.required],
    url: ['', Validators.required],
    duration: [0],
    free_preview: [false],
    description: ['']
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.courseId.set(id);
        this.loadCurriculum();
      }
    });
  }

  loadCurriculum() {
    this.loading.set(true);
    if (!this.courseId()) return;

    this.courseService.fetchModules(this.courseId()!).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          // Depending on API response, map it to the modules array
          this.modules.set(res.data.modules || res.data || []);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching modules', err);
        this.loading.set(false);
      }
    });
  }

  // --- Modal Logic ---

  closeModals() {
    this.showModuleModal.set(false);
    this.showSessionModal.set(false);
    this.editModuleId.set(null);
    this.editSessionId.set(null);
    this.activeModuleId.set(null);
    this.moduleForm.reset();
    this.sessionForm.reset({ source: 'vimeo', free_preview: false, duration: 0 });
  }

  // --- Module Actions ---

  openModuleModal(module?: any) {
    if (module) {
      this.editModuleId.set(module.id);
      this.moduleForm.patchValue({
        name: module.name,
        description: module.description
      });
    } else {
      this.moduleForm.reset();
    }
    this.showModuleModal.set(true);
  }

  saveModule() {
    if (this.moduleForm.invalid || !this.courseId()) return;
    this.submitting.set(true);

    const payload = {
      ...this.moduleForm.value,
      course_id: this.courseId()
    };

    const request$ = this.editModuleId()
      ? this.courseService.updateModule({ ...payload, id: this.editModuleId() })
      : this.courseService.createModule(payload);

    request$.subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.closeModals();
          this.loadCurriculum(); // reload
        }
        this.submitting.set(false);
      },
      error: (err) => {
        console.error('Error saving module', err);
        this.submitting.set(false);
      }
    });
  }

  deleteModule(id: string) {
    if (confirm('Are you sure you want to delete this module and all its sessions?')) {
      this.courseService.deleteModule(id).subscribe({
        next: (res) => {
          if (res.success || res.status) {
            this.loadCurriculum();
          }
        },
        error: (err) => console.error('Error deleting module', err)
      });
    }
  }

  // --- Session Actions ---

  openSessionModal(moduleId: string, session?: any) {
    this.activeModuleId.set(moduleId);
    
    if (session) {
      this.editSessionId.set(session.id);
      this.sessionForm.patchValue({
        title: session.title,
        source: session.source || 'vimeo',
        url: session.url,
        duration: session.duration,
        free_preview: session.free_preview,
        description: session.description
      });
    } else {
      this.sessionForm.reset({ source: 'vimeo', free_preview: false, duration: 0 });
    }
    this.showSessionModal.set(true);
  }

  saveSession() {
    if (this.sessionForm.invalid || !this.courseId() || !this.activeModuleId()) return;
    this.submitting.set(true);

    const payload = {
      ...this.sessionForm.value,
      course_id: this.courseId(),
      module_id: this.activeModuleId()
    };

    const request$ = this.editSessionId()
      ? this.courseService.updateSession({ ...payload, id: this.editSessionId() })
      : this.courseService.createSession(payload);

    request$.subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.closeModals();
          this.loadCurriculum(); // reload
        }
        this.submitting.set(false);
      },
      error: (err) => {
        console.error('Error saving session', err);
        this.submitting.set(false);
      }
    });
  }

  deleteSession(id: string) {
    if (confirm('Are you sure you want to delete this session?')) {
      this.courseService.deleteSession(id).subscribe({
        next: (res) => {
          if (res.success || res.status) {
            this.loadCurriculum();
          }
        },
        error: (err) => console.error('Error deleting session', err)
      });
    }
  }
}
