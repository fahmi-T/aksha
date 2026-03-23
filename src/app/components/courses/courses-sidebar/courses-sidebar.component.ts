import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  Input,
  Output,
  signal,
  effect,
  input,
  output,
  computed,
  ChangeDetectionStrategy,
  inject,
  DestroyRef,
} from '@angular/core';
import feather from 'feather-icons';

interface Category {
  id: number | string;
  name: string;
  count: number;
}

@Component({
  selector: 'app-courses-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './courses-sidebar.component.html',
  styleUrl: './courses-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush, // Important for signals
})
export class CoursesSidebarComponent implements AfterViewInit {
  // Inputs
  categories = input.required<Category[]>();

  // Outputs
  selectedCategory = output<string | number>();
  searchCourse = output<string>();
  // priceRange = output<{ min: number; max: number }>();

  // Local state (signals)
  searchText = signal('');
  activeCategory = signal<number | string>(0);

  minPrice = signal(0);
  maxPrice = signal(200);

  // Computed: for dynamic range track styling
  minPercent = computed(() => (this.minPrice() / 200) * 100);
  maxPercent = computed(() => (this.maxPrice() / 200) * 100);

  constructor() {
    let timer: any;
    const destroy = inject(DestroyRef);

    effect((onCleanup) => {
      const term = this.searchText().trim();
      clearTimeout(timer);
        timer = setTimeout(() => this.searchCourse.emit(term), 400);

        onCleanup(() => clearTimeout(timer));
    });
      // effect(() => this.searchCourse.emit(this.searchText()));
  }

  ngAfterViewInit() {
    feather.replace();
  }

  selectCategory(catId: number | string) {
    const id = catId === this.activeCategory() ? 0 : catId;
    this.activeCategory.set(id);
    this.selectedCategory.emit(id === 0 ? 0 : id);
  }

  clearSearch() {
    this.searchText.set('');

  }

  // Helper to check if category is active (including "All Courses" logic)
  isActive(catId: number | string): boolean {
    return this.activeCategory() === catId || 
           (this.activeCategory() === 0 && catId === 0);
  }
}