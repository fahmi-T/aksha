// accordion-item.component.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-accordion-item',
  standalone: true,
  template: `
    <div class="border border-gray-200 rounded-lg overflow-hidden mb-5">
      <button
        class="w-full px-6 py-4 flex justify-between items-center text-left font-medium hover:bg-gray-50 transition"
        (click)="toggle()"
      >
        <span class="text-lg">{{ title() }}</span>
        <svg
          class="w-5 h-5 text-gray-500 transition-transform duration-300"
          [class.rotate-180]="isOpen"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        [hidden]="!isOpen"
        class="border-t border-gray-200 px-6 transition-all duration-300"
        [class.pb-6]="isOpen"
      >
        <ng-content />
      </div>
    </div>
  `
})
export class AccordionItemComponent {
  title = input.required<string>();
  isOpen = true; // All open initially

  toggle() {
    this.isOpen = !this.isOpen;
  }
}