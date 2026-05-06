import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="flex flex-col w-64 bg-slate-900 h-full text-white">
      <div class="flex items-center justify-center h-20 border-b border-slate-800">
        <h1 class="text-2xl font-bold text-white tracking-wider">AKSHA ADMIN</h1>
      </div>
      <div class="overflow-y-auto overflow-x-hidden flex-grow">
        <ul class="flex flex-col py-4 space-y-1">
          <li class="px-5">
            <div class="flex flex-row items-center h-8">
              <div class="text-sm font-light tracking-wide text-slate-400">Menu</div>
            </div>
          </li>
          
          <li>
            <a routerLink="/admin/dashboard" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-dashboard"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Dashboard</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/institutions" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-building"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Institutions</span>
            </a>
          </li>
          
          <li>
            <a routerLink="/admin/categories" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-apps"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Categories</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/courses" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-book-open"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Courses</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/students" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-users-alt"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Students</span>
            </a>
          </li>
          
          <li>
            <a routerLink="/admin/tutors" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-presentation-edit"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Tutors</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/quizzes" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-clipboard-notes"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Quizzes</span>
            </a>
          </li>
          
          <li>
            <a routerLink="/admin/materials" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-file-alt"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Materials</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/vimeo" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-video"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Vimeo</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/events" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-calender"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Events</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/contacts" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-envelope"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Contacts</span>
            </a>
          </li>

          <li class="px-5 mt-2">
            <div class="flex flex-row items-center h-8">
              <div class="text-sm font-light tracking-wide text-slate-400">Settings</div>
            </div>
          </li>

          <li>
            <a routerLink="/admin/users" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-user"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Users</span>
            </a>
          </li>

          <li>
            <a routerLink="/admin/administrators" routerLinkActive="bg-emerald-600 text-white border-emerald-500" class="relative flex flex-row items-center h-11 focus:outline-none hover:bg-slate-800 text-slate-300 hover:text-white border-l-4 border-transparent hover:border-emerald-500 pr-6">
              <span class="inline-flex justify-center items-center ml-4">
                <i class="uil uil-shield-check"></i>
              </span>
              <span class="ml-2 text-sm tracking-wide truncate">Administrators</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  `
})
export class AdminSidebarComponent {}
