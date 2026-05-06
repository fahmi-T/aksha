import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentService } from '../../../../services/student.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-student-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Enrolled Students</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div class="relative w-64">
            <input type="text" #searchInput (keyup.enter)="onSearch(searchInput.value)" class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500" placeholder="Search students...">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="uil uil-search text-gray-400"></i>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Profile</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Info</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrollment Info</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrollment Date</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading students...</p>
                  </td>
                </tr>
              } @else if (students().length === 0) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-graduation-hat text-3xl text-gray-300"></i>
                    <p class="mt-2">No students found.</p>
                  </td>
                </tr>
              } @else {
                @for (student of students(); track student.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold">
                          {{ student.name ? student.name.charAt(0) : 'S' }}
                        </div>
                        <div class="ml-4">
                          <div class="text-sm font-medium text-gray-900">{{ student.name }}</div>
                          <div class="text-xs text-gray-500">Parent: {{ student.parent_name || 'N/A' }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900"><i class="uil uil-envelope text-gray-400 mr-1"></i> {{ student.email }}</div>
                      <div class="text-sm text-gray-500"><i class="uil uil-phone text-gray-400 mr-1"></i> {{ student.phone }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900">{{ student.course_name || 'No Course' }}</div>
                      <div class="text-xs text-gray-500"><i class="uil uil-building mr-1"></i>{{ student.institution_name || 'Direct' }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ student.createdAt | date:'mediumDate' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a [routerLink]="['details', student.id]" class="text-emerald-600 hover:text-emerald-900 mr-4 cursor-pointer" title="Manage Enrollment">
                        <i class="uil uil-setting text-lg"></i>
                      </a>
                      <button (click)="deleteStudent(student.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Remove Student">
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
              <button [disabled]="currentPage() === 1" (click)="loadStudents(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadStudents(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminStudentListComponent implements OnInit {
  private studentService = inject(StudentService);
  
  students = signal<any[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);
  searchQuery = signal<string>('');

  ngOnInit() {
    this.loadStudents(1);
  }

  onSearch(query: string) {
    this.searchQuery.set(query);
    this.loadStudents(1);
  }

  loadStudents(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.studentService.getStudentList(page).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.students.set(res.data.students || res.data || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching students', err);
        this.loading.set(false);
      }
    });
  }

  deleteStudent(id: string) {
    if (confirm('Are you sure you want to remove this student?')) {
      this.studentService.deleteStudent(id).subscribe({
        next: (res: any) => {
          if (res.success || res.status) {
            this.loadStudents(this.currentPage());
          }
        },
        error: (err: any) => {
          console.error('Error deleting student', err);
        }
      });
    }
  }
}
