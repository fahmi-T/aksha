import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CategoryService } from '../../../../services/category.service';

@Component({
  selector: 'app-admin-category-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Categories</h2>
        <a routerLink="create" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-plus mr-2"></i> Add Category
        </a>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex justify-between items-center">
          <div class="relative w-64">
            <input type="text" #searchInput (keyup.enter)="onSearch(searchInput.value)" class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500" placeholder="Search categories (Enter to search)...">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="uil uil-search text-gray-400"></i>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category Name</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="4" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading categories...</p>
                  </td>
                </tr>
              } @else if (categories().length === 0) {
                <tr>
                  <td colspan="4" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-apps text-3xl text-gray-300"></i>
                    <p class="mt-2">No categories found.</p>
                  </td>
                </tr>
              } @else {
                @for (cat of categories(); track cat.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex-shrink-0 h-12 w-12 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                        @if (cat.image) {
                          <img [src]="cat.image" alt="" class="h-12 w-12 object-cover">
                        } @else {
                          <i class="uil uil-image text-gray-400"></i>
                        }
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ cat.name }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ cat.createdAt | date:'mediumDate' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a [routerLink]="['edit', cat.id]" class="text-blue-600 hover:text-blue-900 mr-4 cursor-pointer" title="Edit">
                        <i class="uil uil-edit text-lg"></i>
                      </a>
                      <button (click)="deleteCategory(cat.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Delete">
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
              <button [disabled]="currentPage() === 1" (click)="loadCategories(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadCategories(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminCategoryListComponent implements OnInit {
  private categoryService = inject(CategoryService);
  
  categories = signal<any[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);
  searchQuery = signal<string>('');

  ngOnInit() {
    this.loadCategories(1);
  }

  onSearch(query: string) {
    this.searchQuery.set(query);
    this.loadCategories(1);
  }

  loadCategories(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.categoryService.getAdminCategories(page, this.searchQuery()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.categories.set(res.data.categories || res.data || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching categories', err);
        this.loading.set(false);
      }
    });
  }

  deleteCategory(id: string) {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadCategories(this.currentPage());
          }
        },
        error: (err) => {
          console.error('Error deleting category', err);
        }
      });
    }
  }
}
