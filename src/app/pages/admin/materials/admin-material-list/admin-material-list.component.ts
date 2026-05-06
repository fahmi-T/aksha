import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MaterialService } from '../../../../services/material.service';

@Component({
  selector: 'app-admin-material-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Course Materials</h2>
        <a routerLink="create" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Add Material
        </a>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material Name</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading materials...</p>
                  </td>
                </tr>
              } @else if (materials().length === 0) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-file-alt text-3xl text-gray-300"></i>
                    <p class="mt-2">No materials found.</p>
                  </td>
                </tr>
              } @else {
                @for (material of materials(); track material.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ material.title }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full" 
                            [ngClass]="material.type === 'PDF' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'">
                        {{ material.type }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ material.course_name || 'N/A' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ material.createdAt | date:'mediumDate' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button (click)="deleteMaterial(material.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Delete">
                        <i class="uil uil-trash-alt text-lg"></i>
                      </button>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AdminMaterialListComponent implements OnInit {
  private materialService = inject(MaterialService);
  
  materials = signal<any[]>([]);
  loading = signal<boolean>(true);

  ngOnInit() {
    this.loadMaterials();
  }

  loadMaterials() {
    this.loading.set(true);
    // Assuming a list endpoint exists or getting by course
    this.materialService.getMaterialList(1).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.materials.set(res.data.materials || res.data || []);
        }
        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching materials', err);
        this.loading.set(false);
      }
    });
  }

  deleteMaterial(id: string) {
    if (confirm('Are you sure you want to delete this material?')) {
      this.materialService.deleteMaterial(id).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.loadMaterials();
          }
        },
        error: (err: any) => console.error('Error deleting material', err)
      });
    }
  }
}
