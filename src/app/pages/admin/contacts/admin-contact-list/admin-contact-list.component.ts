import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactService } from '../../../../services/contact.service';

@Component({
  selector: 'app-admin-contact-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Contact Submissions</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex justify-between items-center">
          <div class="relative w-64">
            <input type="text" #searchInput (keyup.enter)="onSearch(searchInput.value)" class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500" placeholder="Search by name...">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="uil uil-search text-gray-400"></i>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Info</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject / Message</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="4" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading submissions...</p>
                  </td>
                </tr>
              } @else if (contacts().length === 0) {
                <tr>
                  <td colspan="4" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-envelope text-3xl text-gray-300"></i>
                    <p class="mt-2">No contact submissions found.</p>
                  </td>
                </tr>
              } @else {
                @for (contact of contacts(); track contact.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ contact.name }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900"><i class="uil uil-envelope text-gray-400 mr-1"></i> {{ contact.email }}</div>
                      <div class="text-sm text-gray-500"><i class="uil uil-phone text-gray-400 mr-1"></i> {{ contact.phone }}</div>
                    </td>
                    <td class="px-6 py-4">
                      <div class="text-sm font-medium text-gray-900">{{ contact.subject }}</div>
                      <div class="text-sm text-gray-500 whitespace-pre-wrap mt-1">{{ contact.message }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ contact.createdAt | date:'mediumDate' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button (click)="deleteContact(contact.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Delete Inquiry">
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
              <button [disabled]="currentPage() === 1" (click)="loadContacts(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadContacts(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminContactListComponent implements OnInit {
  private contactService = inject(ContactService);
  
  contacts = signal<any[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);
  searchQuery = signal<string>('');

  ngOnInit() {
    this.loadContacts(1);
  }

  onSearch(query: string) {
    this.searchQuery.set(query);
    this.loadContacts(1);
  }

  loadContacts(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.contactService.getAdminContactList(page, this.searchQuery()).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.contacts.set(res.data.contacts || res.data || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching contacts', err);
        this.loading.set(false);
      }
    });
  }

  deleteContact(id: string) {
    if (confirm('Are you sure you want to delete this inquiry?')) {
      this.contactService.deleteContact(id).subscribe({
        next: (res: any) => {
          if (res.success || res.status) {
            this.loadContacts(this.currentPage());
          }
        },
        error: (err: any) => {
          console.error('Error deleting contact', err);
        }
      });
    }
  }
}
