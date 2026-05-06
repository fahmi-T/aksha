import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { RouterLink } from '@angular/router';
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { ScrollToTopComponent } from "../../../components/scroll-to-top/scroll-to-top.component";
import { CommonModule } from '@angular/common';
import { CoursesSidebarComponent } from "../../../components/courses/courses-sidebar/courses-sidebar.component";
import { CategoryService } from '../../../services/category.service';
import { CourseService } from '../../../services/course.service';

interface CategoryList {
  id: number | string;
  name: string;
  count: number;
}

@Component({
  selector: 'app-grid-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    NewsletterComponent,
    FooterComponent,
    ScrollToTopComponent,
    CoursesSidebarComponent
],
  templateUrl: './grid-sidebar.component.html',
  styleUrl: './grid-sidebar.component.scss'
})
export class GridSidebarComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private courseService = inject(CourseService);

  readonly courses = signal<any[]>([]);
  readonly categories = signal<any[]>([]);
  readonly allCategories = signal<CategoryList[]>([]);
  readonly page = signal<number | string>(1);
  readonly catPage = signal<number | string>(1);

  constructor() {
    effect(() => {
      const cats = this.categories();
      const crs = this.courses();
      this.allCategories.set([
        { id: 0, name: 'All Courses', count: crs.length },
        ...cats.map((cat: any) => ({
          id: cat.id,
          name: cat.category_title || cat.name || 'Unnamed',
          count: Number(cat.course_count) || 0,
        })),
      ]);
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadCourses();
  }

  getCourseByCategory(categoryId: number | string): void {
    this.loadCourses(categoryId === 0 || categoryId === '0' ? undefined : { category_id: categoryId });
  }

  searchCourse(search: string): void {
    this.loadCourses(search?.trim() ? { search } : undefined);
  }

  getSessions(item: any): number {
    return (item.modules || []).reduce((total: number, module: any) => total + (module.sessions?.length || 0), 0);
  }

  private loadCategories(): void {
    this.categoryService.getCategories(this.catPage()).subscribe({
      next: (res: any) => {
        if (res.success) this.categories.set(res.data?.categories || []);
      },
      error: (err) => console.error('Failed to load categories', err),
    });
  }

  private loadCourses(filter?: any): void {
    this.courseService.getCourses(this.page(), filter).subscribe({
      next: (res: any) => {
        if (res.success) this.courses.set(res.data?.courses || []);
      },
      error: (err) => console.error('Failed to load courses', err),
    });
  }
}
