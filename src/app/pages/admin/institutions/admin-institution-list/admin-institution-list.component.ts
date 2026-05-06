import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { InstitutionService, InstitutionApiItem } from '../../../../services/institution.service';

@Component({
  selector: 'app-admin-institution-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Institutions</h2>
        <a routerLink="create" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Add Institution
        </a>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex justify-between items-center">
          <div class="relative w-64">
            <input type="text" class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500" placeholder="Search institutions...">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="uil uil-search text-gray-400"></i>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Institution</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stats</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading institutions...</p>
                  </td>
                </tr>
              } @else if (institutions().length === 0) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-building text-3xl text-gray-300"></i>
                    <p class="mt-2">No institutions found.</p>
                  </td>
                </tr>
              } @else {
                @for (inst of institutions(); track inst.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                          @if (inst.institution_img) {
                            <img [src]="inst.institution_img" alt="" class="h-10 w-10 object-cover">
                          } @else {
                            <i class="uil uil-building text-gray-400"></i>
                          }
                        </div>
                        <div class="ml-4">
                          <div class="text-sm font-medium text-gray-900">{{ inst.name }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {{ inst.code }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900">{{ inst.email }}</div>
                      <div class="text-sm text-gray-500">{{ inst.phone }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>Courses: <span class="font-medium">{{ inst.course_count || 0 }}</span></div>
                      <div>Students: <span class="font-medium">{{ inst.enrolled_student_count || 0 }}</span></div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a [routerLink]="['details', inst.id]" class="text-emerald-600 hover:text-emerald-900 mr-4 cursor-pointer" title="View Intelligence">
                        <i class="uil uil-chart-growth text-lg"></i>
                      </a>
                      <a [routerLink]="['edit', inst.id]" class="text-blue-600 hover:text-blue-900 mr-4 cursor-pointer" title="Edit">
                        <i class="uil uil-edit text-lg"></i>
                      </a>
                      <button (click)="deleteInstitution(inst.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Delete">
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
              <button [disabled]="currentPage() === 1" (click)="loadInstitutions(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadInstitutions(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminInstitutionListComponent implements OnInit {
  private institutionService = inject(InstitutionService);
  
  institutions = signal<InstitutionApiItem[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);

  ngOnInit() {
    this.loadInstitutions(1);
  }

  loadInstitutions(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.institutionService.getAdminInstitutionList(page).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.institutions.set(res.data.institutions || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching institutions', err);
        this.loading.set(false);
      }
    });
  }

  deleteInstitution(id: string) {
    if (confirm('Are you sure you want to delete this institution?')) {
      this.institutionService.deleteInstitution(id).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.loadInstitutions(this.currentPage());
          }
        },
        error: (err: any) => {
          console.error('Error deleting institution', err);
        }
      });
    }
  }
}
