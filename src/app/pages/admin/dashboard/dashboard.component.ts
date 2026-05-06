import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentService } from '../../../services/student.service';
import { CourseService } from '../../../services/course.service';
import { InstitutionService } from '../../../services/institution.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mt-4">
      <h2 class="text-2xl font-semibold text-gray-700">Dashboard Overview</h2>
      
      <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Card 1: Students -->
        <div class="bg-white rounded-lg shadow-sm p-6 border-t-4 border-emerald-500">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-emerald-100 text-emerald-500">
              <i class="uil uil-users-alt text-2xl"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-gray-500 text-sm font-medium">Total Students</h3>
              <p class="text-2xl font-bold text-gray-800">{{ stats().students }}</p>
            </div>
          </div>
        </div>

        <!-- Card 2: Courses -->
        <div class="bg-white rounded-lg shadow-sm p-6 border-t-4 border-blue-500">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-blue-100 text-blue-500">
              <i class="uil uil-book-open text-2xl"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-gray-500 text-sm font-medium">Active Courses</h3>
              <p class="text-2xl font-bold text-gray-800">{{ stats().courses }}</p>
            </div>
          </div>
        </div>

        <!-- Card 3: Institutions -->
        <div class="bg-white rounded-lg shadow-sm p-6 border-t-4 border-purple-500">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-purple-100 text-purple-500">
              <i class="uil uil-building text-2xl"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-gray-500 text-sm font-medium">Institutions</h3>
              <p class="text-2xl font-bold text-gray-800">{{ stats().institutions }}</p>
            </div>
          </div>
        </div>

        <!-- Card 4: Placeholder/Revenue -->
        <div class="bg-white rounded-lg shadow-sm p-6 border-t-4 border-orange-500">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-orange-100 text-orange-500">
              <i class="uil uil-dollar-sign-alt text-2xl"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-gray-500 text-sm font-medium">Revenue</h3>
              <p class="text-2xl font-bold text-gray-800">$14,500</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-8 bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 class="text-lg font-semibold text-gray-700 mb-4">Welcome to Aksha Admin</h3>
        <p class="text-gray-500 leading-relaxed">
          You are currently in the command center for Aksha Academy. From here, you can orchestrate every aspect of the learning platform. 
          Use the sidebar to manage institutional partners, refine the course catalog, and oversee student progression.
        </p>
        <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                <h4 class="font-bold text-emerald-800 mb-1">Quick Tip</h4>
                <p class="text-sm text-emerald-700">You can assign courses and materials directly to students from the Student Details view.</p>
            </div>
            <div class="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h4 class="font-bold text-blue-800 mb-1">Platform Status</h4>
                <p class="text-sm text-blue-700">All systems are operational. Backend connected to Aksha Cloud API.</p>
            </div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private institutionService = inject(InstitutionService);

  stats = signal({
    students: 0,
    courses: 0,
    institutions: 0
  });

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    forkJoin({
      students: this.studentService.getStudentList(1),
      courses: this.courseService.getAdminCourseList(1),
      institutions: this.institutionService.getAdminInstitutionList(1)
    }).subscribe({
      next: (res: any) => {
        this.stats.set({
          students: res.students.data?.total_count || 0,
          courses: res.courses.data?.total_count || 0,
          institutions: res.institutions.data?.total_count || 0
        });
      },
      error: (err: any) => {
        console.error('Error loading dashboard stats', err);
      }
    });
  }
}
