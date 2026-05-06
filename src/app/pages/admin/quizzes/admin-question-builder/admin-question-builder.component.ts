import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { QuizService } from '../../../../services/quiz.service';

@Component({
  selector: 'app-admin-question-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-5xl mx-auto mb-10">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center">
          <a routerLink="/admin/quizzes" class="text-gray-500 hover:text-emerald-600 mr-3">
            <i class="uil uil-arrow-left text-xl"></i>
          </a>
          <h2 class="text-2xl font-semibold text-gray-700">Question Builder</h2>
        </div>
        <button (click)="openQuestionModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Add Question
        </button>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        @if (loading()) {
          <div class="py-10 text-center text-gray-500">
            <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
            <p class="mt-2">Loading questions...</p>
          </div>
        } @else if (questions().length === 0) {
          <div class="py-10 text-center text-gray-500 bg-gray-50 rounded border border-dashed border-gray-300">
            <i class="uil uil-question-circle text-3xl text-gray-300"></i>
            <p class="mt-2">No questions found for this quiz.</p>
            <button (click)="openQuestionModal()" class="mt-4 px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-md">
              Add First Question
            </button>
          </div>
        } @else {
          <div class="space-y-6">
            @for (q of questions(); track q.id; let idx = $index) {
              <div class="border border-gray-200 rounded-lg overflow-hidden bg-white">
                <div class="bg-gray-50 p-4 flex justify-between items-start border-b border-gray-200">
                  <div class="flex">
                    <span class="flex-shrink-0 h-8 w-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold mr-3">
                      {{ idx + 1 }}
                    </span>
                    <div>
                      <h3 class="text-lg font-medium text-gray-900 mt-1">{{ q.question }}</h3>
                      @if (q.question_type) {
                        <span class="inline-block mt-2 px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-md">{{ q.question_type }}</span>
                      }
                    </div>
                  </div>
                  <div class="flex space-x-2 ml-4">
                    <!-- Note: The API does not explicitly provide an endpoint for editing existing questions with their options in one go, but we map it if available -->
                    <button (click)="openQuestionModal(q)" class="p-2 text-gray-500 hover:text-blue-600 bg-white rounded border border-gray-200 shadow-sm">
                      <i class="uil uil-edit"></i>
                    </button>
                    <button (click)="deleteQuestion(q.id)" class="p-2 text-gray-500 hover:text-rose-600 bg-white rounded border border-gray-200 shadow-sm">
                      <i class="uil uil-trash-alt"></i>
                    </button>
                  </div>
                </div>

                <div class="p-4">
                  <h4 class="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">Options</h4>
                  <ul class="space-y-2">
                    @for (opt of q.options; track opt.id) {
                      <li class="flex items-center p-3 rounded-md border" [ngClass]="opt.is_correct ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-gray-200 text-gray-700'">
                        <div class="mr-3">
                          @if (opt.is_correct) {
                            <i class="uil uil-check-circle text-green-500 text-xl"></i>
                          } @else {
                            <i class="uil uil-circle text-gray-300 text-xl"></i>
                          }
                        </div>
                        <span [class.font-medium]="opt.is_correct">{{ opt.option_text }}</span>
                      </li>
                    }
                  </ul>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <!-- Question Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto pt-10 pb-10">
        <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 my-auto flex flex-col max-h-[90vh]">
          <div class="flex justify-between items-center p-4 border-b flex-shrink-0">
            <h3 class="text-lg font-medium text-gray-900">{{ editQuestionId() ? 'Edit Question' : 'Add Question' }}</h3>
            <button (click)="closeModal()" class="text-gray-400 hover:text-gray-500">
              <i class="uil uil-times text-xl"></i>
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto flex-grow">
            <form [formGroup]="questionForm" id="questionForm" (ngSubmit)="saveQuestion()">
              <div class="space-y-6">
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Question Text <span class="text-rose-500">*</span></label>
                  <textarea formControlName="question" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Question Type</label>
                  <select formControlName="question_type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                    <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                    <option value="SINGLE_CHOICE">Single Choice</option>
                  </select>
                </div>

                <div class="border-t border-gray-200 pt-6">
                  <div class="flex justify-between items-center mb-4">
                    <h4 class="text-md font-medium text-gray-900">Options</h4>
                    <button type="button" (click)="addOption()" class="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                      <i class="uil uil-plus"></i> Add Option
                    </button>
                  </div>

                  <div formArrayName="options" class="space-y-3">
                    @for (optionControl of options.controls; track $index; let idx = $index) {
                      <div [formGroupName]="idx" class="flex items-center space-x-3 bg-gray-50 p-3 rounded-md border border-gray-200">
                        
                        <div class="flex flex-col items-center justify-center">
                          <label class="text-xs text-gray-500 mb-1">Correct</label>
                          <input type="checkbox" formControlName="is_correct" class="h-5 w-5 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded">
                        </div>
                        
                        <div class="flex-grow">
                          <label class="sr-only">Option Text</label>
                          <input type="text" formControlName="option_text" placeholder="Enter option text..." class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        </div>
                        
                        <button type="button" (click)="removeOption(idx)" [disabled]="options.length <= 2" class="text-gray-400 hover:text-rose-500 disabled:opacity-30 mt-5">
                          <i class="uil uil-trash-alt text-xl"></i>
                        </button>
                      </div>
                    }
                  </div>
                  @if (options.length < 2) {
                    <p class="text-rose-500 text-xs mt-2">A question must have at least 2 options.</p>
                  }
                </div>

              </div>
            </form>
          </div>

          <div class="p-4 border-t bg-gray-50 flex justify-end space-x-2 rounded-b-lg flex-shrink-0">
            <button type="button" (click)="closeModal()" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
            <button type="submit" form="questionForm" [disabled]="questionForm.invalid || submitting() || !hasCorrectOption()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-medium disabled:opacity-50">
              {{ submitting() ? 'Saving...' : 'Save Question' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminQuestionBuilderComponent implements OnInit {
  private fb = inject(FormBuilder);
  private quizService = inject(QuizService);
  private route = inject(ActivatedRoute);

  quizId = signal<string | null>(null);
  questions = signal<any[]>([]);
  loading = signal<boolean>(true);
  submitting = signal<boolean>(false);

  showModal = signal<boolean>(false);
  editQuestionId = signal<string | null>(null);

  questionForm: FormGroup = this.fb.group({
    question: ['', Validators.required],
    question_type: ['MULTIPLE_CHOICE', Validators.required],
    options: this.fb.array([])
  });

  get options() {
    return this.questionForm.get('options') as FormArray;
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.quizId.set(id);
        this.loadQuestions();
      }
    });
  }

  loadQuestions() {
    this.loading.set(true);
    if (!this.quizId()) return;

    // Passing page 1, assuming questions aren't heavily paginated for a builder
    this.quizService.getAdminQuestionList(1, this.quizId()!).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.questions.set(res.data.questions || res.data || []);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching questions', err);
        this.loading.set(false);
      }
    });
  }

  // --- Form Array Methods ---

  createOptionFormGroup(optionText = '', isCorrect = false) {
    return this.fb.group({
      option_text: [optionText, Validators.required],
      is_correct: [isCorrect]
    });
  }

  addOption() {
    this.options.push(this.createOptionFormGroup());
  }

  removeOption(index: number) {
    if (this.options.length > 2) {
      this.options.removeAt(index);
    }
  }

  hasCorrectOption(): boolean {
    return this.options.controls.some(ctrl => ctrl.get('is_correct')?.value === true);
  }

  // --- Modal Actions ---

  openQuestionModal(question?: any) {
    this.options.clear();

    if (question) {
      this.editQuestionId.set(question.id);
      this.questionForm.patchValue({
        question: question.question,
        question_type: question.question_type || 'MULTIPLE_CHOICE'
      });
      
      if (question.options && question.options.length > 0) {
        question.options.forEach((opt: any) => {
          this.options.push(this.createOptionFormGroup(opt.option_text, opt.is_correct));
        });
      } else {
        // Fallback defaults
        this.addOption();
        this.addOption();
      }
    } else {
      this.editQuestionId.set(null);
      this.questionForm.patchValue({ question: '', question_type: 'MULTIPLE_CHOICE' });
      this.addOption();
      this.addOption();
      this.addOption();
      this.addOption();
    }
    
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.editQuestionId.set(null);
  }

  saveQuestion() {
    if (this.questionForm.invalid || !this.quizId() || !this.hasCorrectOption()) {
      this.questionForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    const payload = {
      ...this.questionForm.value,
      quiz_id: this.quizId()
    };

    const request$ = this.editQuestionId()
      ? this.quizService.editQuestion({ ...payload, id: this.editQuestionId() })
      : this.quizService.addQuestions(payload);

    request$.subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.closeModal();
          this.loadQuestions();
        } else {
          console.error('Save failed', res.message);
        }
        this.submitting.set(false);
      },
      error: (err) => {
        console.error('Error saving question', err);
        this.submitting.set(false);
      }
    });
  }

  deleteQuestion(id: string) {
    if (confirm('Are you sure you want to delete this question?')) {
      this.quizService.deleteQuestion(id).subscribe({
        next: (res) => {
          if (res.success || res.status) {
            this.loadQuestions();
          }
        },
        error: (err) => console.error('Error deleting question', err)
      });
    }
  }
}
