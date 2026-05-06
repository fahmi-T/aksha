import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VimeoService } from '../../../../services/vimeo.service';

@Component({
  selector: 'app-admin-vimeo-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-700">Vimeo Videos</h2>
        <a routerLink="upload" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md flex items-center transition-colors">
          <i class="uil uil-cloud-upload mr-2"></i> Upload Video
        </a>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Video Title</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vimeo ID</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-spinner-alt animate-spin text-2xl"></i>
                    <p class="mt-2">Loading videos...</p>
                  </td>
                </tr>
              } @else if (videos().length === 0) {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                    <i class="uil uil-video text-3xl text-gray-300"></i>
                    <p class="mt-2">No videos found.</p>
                  </td>
                </tr>
              } @else {
                @for (video of videos(); track video.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4">
                      <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-16 bg-gray-200 rounded flex items-center justify-center">
                          <i class="uil uil-play text-gray-500"></i>
                        </div>
                        <div class="ml-4">
                          <div class="text-sm font-medium text-gray-900">{{ video.title || 'Untitled' }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {{ video.vimeo_id || video.videoId }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ video.duration ? video.duration + ' mins' : 'N/A' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ video.createdAt | date:'mediumDate' }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button (click)="deleteVideo(video.id)" class="text-rose-600 hover:text-rose-900 focus:outline-none cursor-pointer" title="Delete">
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
              <button [disabled]="currentPage() === 1" (click)="loadVideos(currentPage() - 1)" class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50">Previous</button>
              <button (click)="loadVideos(currentPage() + 1)" class="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminVimeoListComponent implements OnInit {
  private vimeoService = inject(VimeoService);
  
  videos = signal<any[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  totalCount = signal<number>(0);

  ngOnInit() {
    this.loadVideos(1);
  }

  loadVideos(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    
    this.vimeoService.getVimeoList(page).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.videos.set(res.data.videos || res.data || []);
          this.totalCount.set(res.data.total_count || 0);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching vimeo videos', err);
        this.loading.set(false);
      }
    });
  }

  deleteVideo(id: string) {
    if (confirm('Are you sure you want to delete this video?')) {
      this.vimeoService.deleteVimeoVideo(id).subscribe({
        next: (res) => {
          if (res.success || res.status) {
            this.loadVideos(this.currentPage());
          }
        },
        error: (err) => {
          console.error('Error deleting video', err);
        }
      });
    }
  }
}
