import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { VimeoService } from '../../../../services/vimeo.service';

@Component({
  selector: 'app-admin-vimeo-upload',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="mt-4 max-w-2xl mx-auto">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/vimeo" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">Upload Vimeo Video</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden p-6">
        <div class="space-y-6">
          <!-- Video File Upload Area -->
          <div 
            class="border-2 border-dashed border-gray-300 rounded-lg p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 transition-colors"
            (click)="fileInput.click()">
            <input type="file" #fileInput (change)="onFileSelected($event)" accept="video/mp4,video/x-m4v,video/*" class="hidden">
            
            @if (selectedFile()) {
              <div class="text-emerald-600 mb-2">
                <i class="uil uil-check-circle text-5xl"></i>
              </div>
              <h3 class="text-lg font-medium text-gray-900">{{ selectedFile()?.name }}</h3>
              <p class="text-sm text-gray-500 mt-1">{{ formatBytes(selectedFile()?.size || 0) }}</p>
              <button class="mt-4 text-sm text-blue-600 hover:underline" (click)="$event.stopPropagation(); fileInput.click()">Change File</button>
            } @else {
              <div class="text-gray-400 mb-2">
                <i class="uil uil-cloud-upload text-5xl"></i>
              </div>
              <h3 class="text-lg font-medium text-gray-900">Click to select a video file</h3>
              <p class="text-sm text-gray-500 mt-1">MP4, WebM or OGG (Max 2GB)</p>
            }
          </div>
        </div>

        <div class="mt-8 pt-5 border-t border-gray-200 flex justify-end">
          <a routerLink="/admin/vimeo" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none mr-3">
            Cancel
          </a>
          <button (click)="uploadVideo()" [disabled]="!selectedFile() || uploading()" class="inline-flex justify-center px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
            @if (uploading()) {
              <i class="uil uil-spinner-alt animate-spin mr-2"></i> Uploading...
            } @else {
              <i class="uil uil-cloud-upload mr-2"></i> Upload Video
            }
          </button>
        </div>
      </div>
    </div>
  `
})
export class AdminVimeoUploadComponent {
  private vimeoService = inject(VimeoService);
  private router = inject(Router);

  selectedFile = signal<File | null>(null);
  uploading = signal<boolean>(false);

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
    }
  }

  formatBytes(bytes: number, decimals = 2) {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  }

  uploadVideo() {
    if (!this.selectedFile()) return;

    this.uploading.set(true);
    
    const formData = new FormData();
    formData.append('video', this.selectedFile()!);

    this.vimeoService.createVimeoVideo(formData).subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.router.navigate(['/admin/vimeo']);
        } else {
          console.error('Upload failed', res.message);
          this.uploading.set(false);
        }
      },
      error: (err) => {
        console.error('Error uploading video', err);
        this.uploading.set(false);
      }
    });
  }
}
