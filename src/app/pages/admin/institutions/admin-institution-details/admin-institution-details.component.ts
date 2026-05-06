import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { InstitutionService } from '../../../../services/institution.service';

@Component({
  selector: 'app-admin-institution-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4 max-w-6xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/institutions" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">Institution Intelligence</h2>
      </div>

      @if (loading()) {
        <div class="py-10 text-center">
          <i class="uil uil-spinner-alt animate-spin text-3xl text-emerald-600"></i>
        </div>
      } @else if (institution()) {
        <div class="space-y-6">
          
          <!-- Header Card -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row items-center">
            <div class="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border border-gray-200">
              @if (institution().institution_img) {
                <img [src]="institution().institution_img" class="h-full w-full object-cover">
              } @else {
                <i class="uil uil-building text-4xl text-gray-400"></i>
              }
            </div>
            <div class="md:ml-6 mt-4 md:mt-0 text-center md:text-left flex-grow">
              <h3 class="text-2xl font-bold text-gray-900">{{ institution().name }}</h3>
              <p class="text-gray-500">Code: <span class="font-mono text-emerald-600">{{ institution().code }}</span></p>
              <div class="flex flex-wrap justify-center md:justify-start gap-4 mt-2">
                <span class="text-sm text-gray-600"><i class="uil uil-envelope mr-1"></i>{{ institution().email }}</span>
                <span class="text-sm text-gray-600"><i class="uil uil-phone mr-1"></i>{{ institution().phone }}</span>
              </div>
            </div>
            <div class="mt-4 md:mt-0 flex gap-2">
               <div class="text-center px-4 border-r border-gray-100">
                  <div class="text-xl font-bold text-gray-800">{{ institution().course_count || 0 }}</div>
                  <div class="text-xs text-gray-500 uppercase">Courses</div>
               </div>
               <div class="text-center px-4">
                  <div class="text-xl font-bold text-gray-800">{{ institution().enrolled_student_count || 0 }}</div>
                  <div class="text-xs text-gray-500 uppercase">Students</div>
               </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Linked Courses -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
               <div class="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                  <h4 class="font-bold text-gray-700">Course Portfolio</h4>
               </div>
               <div class="p-4 space-y-3">
                  @if (courses().length > 0) {
                    @for (c of courses(); track c.id) {
                      <div class="flex items-center p-3 hover:bg-gray-50 rounded-md border border-gray-100 transition-colors">
                        <div class="h-10 w-10 bg-emerald-100 text-emerald-600 rounded flex items-center justify-center mr-3">
                          <i class="uil uil-book-open"></i>
                        </div>
                        <div class="flex-grow">
                          <div class="text-sm font-bold text-gray-900">{{ c.title }}</div>
                          <div class="text-xs text-gray-500">{{ c.category_name }}</div>
                        </div>
                      </div>
                    }
                  } @else {
                    <div class="py-10 text-center text-gray-500 italic">No courses linked to this institution yet.</div>
                  }
               </div>
            </div>

            <!-- Recent Tutors/Admins for this institution -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
               <div class="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                  <h4 class="font-bold text-gray-700">Institutional Tutors</h4>
               </div>
               <div class="p-4">
                  @if (tutors().length > 0) {
                    <div class="space-y-4">
                      @for (t of tutors(); track t.id) {
                        <div class="flex items-center justify-between">
                          <div class="flex items-center">
                            <div class="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold mr-3">
                              {{ t.name?.charAt(0) }}
                            </div>
                            <div>
                              <div class="text-sm font-medium text-gray-900">{{ t.name }}</div>
                              <div class="text-xs text-gray-500">{{ t.phone_no }}</div>
                            </div>
                          </div>
                          <span class="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full">Tutor</span>
                        </div>
                      }
                    </div>
                  } @else {
                    <div class="py-10 text-center text-gray-500 italic">No tutors assigned yet.</div>
                  }
               </div>
            </div>
          </div>

        </div>
      }
    </div>
  `
})
export class AdminInstitutionDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private institutionService = inject(InstitutionService);

  loading = signal<boolean>(true);
  institution = signal<any>(null);
  courses = signal<any[]>([]);
  tutors = signal<any[]>([]);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadDetails(id);
      }
    });
  }

  loadDetails(id: string) {
    this.loading.set(true);
    
    // Using ForkJoin would be cleaner but I'll do nested/sequential for simplicity in this turn
    this.institutionService.getAdminInstitutionView(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.institution.set(res.data.institution || res.data);
          this.courses.set(res.data.courses || []);
        }
        
        // Load tutors
        this.institutionService.getTutorList(1, id).subscribe((tRes: any) => {
          if (tRes.success && tRes.data) {
            this.tutors.set(tRes.data.tutors || []);
          }
          this.loading.set(false);
        });
      },
      error: () => this.loading.set(false)
    });
  }
}
