import { CommonModule } from '@angular/common';
import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { CoursesSidebarComponent } from "../../../components/courses/courses-sidebar/courses-sidebar.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { CategoryService } from '../../../services/category.service';
import { CourseService } from '../../../services/course.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../../../services/auth.service';

interface CategoryList {
  id: number | string;
  name: string;
  count: number;
}

@Component({
  selector: 'app-video-listing',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    NewsletterComponent,
    CoursesSidebarComponent,
    FooterComponent
  ],
  templateUrl: './video-listing.component.html',
  styleUrl: './video-listing.component.scss'
})
export class VideoListingComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private courseService = inject(CourseService);
  private sanitizer = inject(DomSanitizer);
  protected readonly authService = inject(AuthService);
  protected readonly router = inject(Router);

  // Signals for data
  courses = signal<any[]>([]);
  categories = signal<any[]>([]);
  viewCourses = signal<any[]>([]);

  // This is the sidebar list with "All Courses" + real categories
  allCategories = signal<CategoryList[]>([]);

  // Pagination signals
  catPage = signal<number | string>(1);
  page = signal<number | string>(1);

  // Create effect in constructor (injection context!)
  constructor() {
    effect(() => {
      const cats = this.categories();
      const crs = this.courses();

      // Only build sidebar once both are loaded
      if (cats.length > 0 || crs.length > 0) {
        const sidebarCategories: CategoryList[] = [
          {
            id: 0,
            name: 'All Courses',
            count: crs.length
          },
          ...cats.map((cat: any) => ({
            id: cat.id,
            name: cat.category_title || 'Unnamed',
            count: 10 // Replace with real count if you fetch it server-side
          }))
        ];

        this.allCategories.set(sidebarCategories);

        // Initially show all courses
        if (crs.length > 0 && this.viewCourses().length === 0) {
          this.viewCourses.set(crs);
        }
      }
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadCourses();
    this.authService.isLoggedIn$.subscribe(isLoggedIn => {
      if (isLoggedIn) {
        this.router.navigate(['/courses-list'])
      }
    })
  }

  private loadCategories() {
    this.categoryService.getCategories(this.catPage()).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.categories.set(res.data.categories || []);
        }
      },
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  private loadCourses(filter?: any) {
    this.courseService.getCourses(this.page(), filter).subscribe({
      next: (res: any) => {
        if (res.success) {
          const coursesData = res.data.courses || [];
          this.courses.set(coursesData);

          if (!filter) {
            this.viewCourses.set(coursesData);
          } else {
            this.viewCourses.set(coursesData);
          }
        }
      },
      error: (err) => console.error('Failed to load courses', err)
    });
  }

  getCourseByCategory(categoryId: number | string) {
    if (categoryId === 0 || categoryId === '0') {
      this.viewCourses.set(this.courses());
      return;
    }

    this.loadCourses({ category_id: categoryId });
  }

  searchCourse(searchTerm: string) {
    const trimmed = searchTerm?.trim();
    if (!trimmed) {
      this.viewCourses.set(this.courses());
      return;
    }

    this.loadCourses({ search: trimmed });
  }

  getSessions(data: any): number {
    return data.modules?.reduce(
      (total: number, module: any) => total + (module.sessions?.length || 0),
      0
    ) || 0;
  }

  getYoutubeEmbedUrl(url: string): SafeResourceUrl {
    let videoId = '';
    if (url.includes('youtu.be')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (url.includes('v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${videoId}`
    );
  }
}