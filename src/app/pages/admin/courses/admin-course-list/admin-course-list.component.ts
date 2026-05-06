import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CourseService } from '../../../../services/course.service';

@Component({
  selector: 'app-admin-course-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Courses</h2>
        <a routerLink="create" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Create Course
        </a>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course Info</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price / Type</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Modules/Sessions</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading courses...</p>
                  </td>
                </tr>
              } @else if (courses().length === 0) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-book-open text-3xl text-gray-300"></i>
                    <p class="mt-2">No courses found.</p>
                  </td>
                </tr>
              } @else {
                @for (course of courses(); track course.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4">
                      <div class="flex items-center">
                        <div class="flex-shrink-0 h-12 w-16 bg-gray-100 rounded overflow-hidden">
                          @if (course.image) {
                            <img [src]="course.image" alt="" class="h-full w-full object-cover">
                          } @else {
                            <div class="flex items-center justify-center h-full w-full">
                              <i class="uil uil-image text-gray-400"></i>
                            </div>
                          }
                        </div>
                        <div class="ml-4">
                          <div class="text-sm font-medium text-gray-900 line-clamp-1" [title]="course.title">{{ course.title }}</div>
                          <div class="text-xs text-gray-500">{{ course.category_name || 'No Category' }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900 font-medium">₹{{ course.price }}</div>
                      <div class="text-xs text-gray-500">
                        <span class="capitalize">{{ course.type }}</span> 
                        <span *ngIf="course.price > 0 && course.discount > 0" class="text-green-600 ml-1">(-{{course.discount}}%)</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full" 
                            [ngClass]="course.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'">
                        {{ course.status ? 'Active' : 'Draft' }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       <a [routerLink]="['modules', course.id]" class="text-emerald-600 hover:text-emerald-900 font-medium hover:underline flex items-center">
                          <i class="uil uil-layer-group mr-1"></i> Manage Curriculum
                       </a>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a [routerLink]="['edit', course.id]" class="text-blue-600 hover:text-blue-900 mr-4 cursor-pointer" title="Edit Course Details">
                        <i class="uil uil-edit text-lg"></i>
                      </a>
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
              <button [disabled]="currentPage() === 1" (click)="loadCourses(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadCourses(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminCourseListComponent implements OnInit {
  private courseService = inject(CourseService);
  
  courses = signal<any[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);

  ngOnInit() {
    this.loadCourses(1);
  }

  loadCourses(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.courseService.getAdminCourseList(page).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.courses.set(res.data.courses || res.data || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching courses', err);
        this.loading.set(false);
      }
    });
  }
}
