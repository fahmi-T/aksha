import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  template: `
    <header class="flex items-center justify-between px-6 py-4 bg-white border-b-4 border-emerald-600">
      <div class="flex items-center">
        <button class="text-gray-500 focus:outline-none lg:hidden">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6H20M4 12H20M4 18H11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
        </button>
      </div>
      
      <div class="flex items-center">
        <div class="relative">
          <button (click)="logout()" class="flex items-center text-sm px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-md focus:outline-none transition-colors">
            <i class="uil uil-sign-out-alt mr-2"></i> Logout
          </button>
        </div>
      </div>
    </header>
  `
})
export class AdminHeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
