import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { QuizService } from '../../../../services/quiz.service';

@Component({
  selector: 'app-admin-quiz-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Quizzes & Assessments</h2>
        <a routerLink="create" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Create Quiz
        </a>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <!-- Filter Tabs -->
        <div class="border-b border-gray-200">
          <nav class="-mb-px flex">
            <button (click)="setType('')" [class.border-emerald-500]="activeType() === ''" [class.text-emerald-600]="activeType() === ''" class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm">
              All Quizzes
            </button>
            <button (click)="setType('GENERAL')" [class.border-emerald-500]="activeType() === 'GENERAL'" [class.text-emerald-600]="activeType() === 'GENERAL'" class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm">
              General
            </button>
            <button (click)="setType('COURSE')" [class.border-emerald-500]="activeType() === 'COURSE'" [class.text-emerald-600]="activeType() === 'COURSE'" class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm">
              Course Specific
            </button>
            <button (click)="setType('INSTITUTION')" [class.border-emerald-500]="activeType() === 'INSTITUTION'" [class.text-emerald-600]="activeType() === 'INSTITUTION'" class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm">
              Institution Specific
            </button>
          </nav>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quiz Title</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type / Target</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass Mark</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Questions</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading quizzes...</p>
                  </td>
                </tr>
              } @else if (quizzes().length === 0) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-clipboard-notes text-3xl text-gray-300"></i>
                    <p class="mt-2">No quizzes found.</p>
                  </td>
                </tr>
              } @else {
                @for (quiz of quizzes(); track quiz.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ quiz.title }}</div>
                      <div class="text-xs text-gray-500 line-clamp-1">{{ quiz.description || 'No description' }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {{ quiz.quiz_type }}
                      </span>
                      @if (quiz.course_name) {
                        <div class="text-xs text-gray-500 mt-1"><i class="uil uil-book-open mr-1"></i>{{ quiz.course_name }}</div>
                      }
                      @if (quiz.institution_name) {
                        <div class="text-xs text-gray-500 mt-1"><i class="uil uil-building mr-1"></i>{{ quiz.institution_name }}</div>
                      }
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ quiz.pass_mark }}%
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <a [routerLink]="['builder', quiz.id]" class="text-emerald-600 hover:text-emerald-900 font-medium hover:underline flex items-center">
                         <i class="uil uil-list-ui-alt mr-1"></i> Build Questions
                      </a>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a [routerLink]="['edit', quiz.id]" class="text-blue-600 hover:text-blue-900 mr-4 cursor-pointer" title="Edit Quiz Settings">
                        <i class="uil uil-edit text-lg"></i>
                      </a>
                      <button (click)="deleteQuiz(quiz.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Delete Quiz">
                        <i class="uil uil-trash-alt text-lg"></i>
                      </button>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        @if (totalCount() > 10) {
          <div class="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <span class="text-sm text-gray-700">Showing page {{ currentPage() }}</span>
            <div class="flex space-x-2">
              <button [disabled]="currentPage() === 1" (click)="loadQuizzes(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadQuizzes(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminQuizListComponent implements OnInit {
  private quizService = inject(QuizService);
  
  quizzes = signal<any[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);
  activeType = signal<string>(''); // GENERAL, COURSE, INSTITUTION

  ngOnInit() {
    this.loadQuizzes(1);
  }

  setType(type: string) {
    this.activeType.set(type);
    this.loadQuizzes(1);
  }

  loadQuizzes(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.quizService.getAdminQuizList(page, this.activeType()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.quizzes.set(res.data.quizzes || res.data || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching quizzes', err);
        this.loading.set(false);
      }
    });
  }

  deleteQuiz(id: string) {
    if (confirm('Are you sure you want to delete this quiz and all its questions?')) {
      this.quizService.deleteQuiz(id).subscribe({
        next: (res) => {
          if (res.success || res.status) {
            this.loadQuizzes(this.currentPage());
          }
        },
        error: (err) => {
          console.error('Error deleting quiz', err);
        }
      });
    }
  }
}
