import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EventService } from '../../../../services/event.service';

@Component({
  selector: 'app-admin-event-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="mt-4 max-w-2xl mx-auto mb-10">
      <div class="flex items-center mb-6">
        <a routerLink="/admin/events" class="text-gray-500 hover:text-emerald-600 mr-3">
          <i class="uil uil-arrow-left text-xl"></i>
        </a>
        <h2 class="text-2xl font-semibold text-gray-700">Create New Event</h2>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="space-y-6">
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Event Title <span class="text-rose-500">*</span></label>
              <input type="text" formControlName="title" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Date <span class="text-rose-500">*</span></label>
                <input type="date" formControlName="date" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Time <span class="text-rose-500">*</span></label>
                <input type="time" formControlName="time" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Event Type <span class="text-rose-500">*</span></label>
              <select formControlName="type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
                <option value="LIVE">Live Session (Zoom/GMeet)</option>
                <option value="WEBINAR">Webinar</option>
                <option value="WORKSHOP">Workshop</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Meeting Link <span class="text-rose-500">*</span></label>
              <input type="url" formControlName="link" placeholder="https://..." class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea formControlName="description" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"></textarea>
            </div>

            <div class="pt-5 border-t border-gray-200 flex justify-end">
              <a routerLink="/admin/events" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 mr-3">Cancel</a>
              <button type="submit" [disabled]="form.invalid || submitting()" class="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-medium disabled:opacity-50">
                @if (submitting()) {
                  <i class="uil uil-spinner-alt animate-spin mr-2"></i> Creating...
                } @else {
                  Create Event
                }
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminEventFormComponent {
  private fb = inject(FormBuilder);
  private eventService = inject(EventService);
  private router = inject(Router);

  submitting = signal<boolean>(false);

  form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    type: ['LIVE', Validators.required],
    link: ['', [Validators.required, Validators.pattern('https?://.+')]],
    description: ['']
  });

  onSubmit() {
    if (this.form.invalid) return;
    
    this.submitting.set(true);
    this.eventService.createEvent(this.form.value).subscribe({
      next: (res) => {
        if (res.success || res.status) {
          this.router.navigate(['/admin/events']);
        } else {
          this.submitting.set(false);
        }
      },
      error: (err) => {
        console.error('Error creating event', err);
        this.submitting.set(false);
      }
    });
  }
}
