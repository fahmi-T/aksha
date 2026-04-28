import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CategoryService } from '../../../services/category.service';
import { CourseService } from '../../../services/course.service';
import { CategoryList, Course } from './enrolled-courses.type';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { CoursesSidebarComponent } from '../../../components/courses/courses-sidebar/courses-sidebar.component';
import { NewsletterComponent } from '../../../components/newsletter/newsletter.component';
import { FooterComponent } from '../../../components/footer/footer.component';

@Component({
  selector: 'app-enrolled-courses',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NavbarComponent,
    CoursesSidebarComponent,
    NewsletterComponent,
    FooterComponent
  ],
  templateUrl: `./enrolled-courses.component.html`,
  styleUrl: './enrolled-courses.component.scss'
})
export class EnrolledCoursesComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private courseService = inject(CourseService);
  private sanitizer = inject(DomSanitizer);

  enrolledCourses = signal<Course[]>([]);
  enrolledViewCourses = signal<Course[]>([]);
  
  allCourses = signal<Course[]>([]);
  allViewCourses = signal<Course[]>([]);
  
  categories = signal<any[]>([]);
  
  allCategories = signal<CategoryList[]>([]);
  
  catPage = signal<number>(1);
  enrolledPage = signal<number>(1);
  allCoursesPage = signal<number>(1);
  
  loadingEnrolled = signal<boolean>(true);
  loadingAll = signal<boolean>(true);
  loadingCategories = signal<boolean>(true);
  
  totalEnrolled = signal<number>(0);
  totalAllCourses = signal<number>(0);
  enrolledLimit = signal<number>(20);
  allCoursesLimit = signal<number>(20);
  
  searchTerm = signal<string>('');
  selectedCategory = signal<string | number>('all');

  
  constructor() {
    effect(() => {
      const cats = this.categories();
      const allCrs = this.allCourses();
      
      if (cats.length > 0 || allCrs.length > 0) {
        const sidebarCategories: CategoryList[] = [
          {
            id: 'all',
            name: 'All Courses',
            count: allCrs.length
          },
          ...cats.map((cat: any) => ({
            id: cat.id,
            name: cat.category_title || 'Unnamed',
            count: allCrs.filter(course => course.category === cat.id).length
          }))
        ];
        
        this.allCategories.set(sidebarCategories);
        
        if (allCrs.length > 0 && this.allViewCourses().length === 0) {
          this.allViewCourses.set(allCrs);
        }
      }
    });
    
    effect(() => {
      const search = this.searchTerm();
      const category = this.selectedCategory();
      const enrolled = this.enrolledCourses();
      
      let filtered = [...enrolled];
      
      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(course =>
          (course.course_title || course.name || '').toLowerCase().includes(searchLower) ||
          (course.description || '').toLowerCase().includes(searchLower) ||
          (course.card_title || '').toLowerCase().includes(searchLower)
        );
      }
      
      if (category !== 'all') {
        filtered = filtered.filter(course => course.category === String(category));
      }
      
      this.enrolledViewCourses.set(filtered);
    });
  }

  ngOnInit(): void {
    this.loadEnrolledCourses();
    this.loadAllCourses();
    this.loadCategories();
  }

  private loadEnrolledCourses(page: number = 1): void {
    this.loadingEnrolled.set(true);
    this.enrolledPage.set(page);
    
    this.courseService.getEnrolledCourseList(page).subscribe({
      next: (res: any) => {
        if (res.success) {
          const coursesData = (res.data.courses || []).map((course: Course) => this.mapEnrolledCourse(course));
          this.enrolledCourses.update(current => page === 1 ? coursesData : [...current, ...coursesData]);
          this.enrolledViewCourses.set(coursesData);
          this.totalEnrolled.set(res.data.total_count || 0);
          this.enrolledLimit.set(res.data.limit || 20);
        }
        this.loadingEnrolled.set(false);
      },
      error: (err) => {
        console.error('Failed to load enrolled courses', err);
        this.loadingEnrolled.set(false);
      }
    });
  }

  private mapEnrolledCourse(course: Course): Course {
    return {
      ...course,
      card_title: course.card_title || course.overview || course.level || '',
      course_img: course.course_img || course.img || 'assets/images/course/1.jpg',
      description: course.description || course.overview || 'No description available',
      materials: course.materials || [],
      resource_notes: course.resource_notes || [],
    };
  }

  private loadAllCourses(page: number = 1, filter?: any): void {
    this.loadingAll.set(true);
    this.allCoursesPage.set(page);
    
    this.courseService.getCourses(page, filter).subscribe({
      next: (res: any) => {
        if (res.success) {
          const coursesData = res.data.courses || [];
          this.allCourses.update(current => page === 1 ? coursesData : [...current, ...coursesData]);
          this.allViewCourses.set(coursesData);
          this.totalAllCourses.set(res.data.total_count || 0);
          this.allCoursesLimit.set(res.data.limit || 20);
        }
        this.loadingAll.set(false);
      },
      error: (err) => {
        console.error('Failed to load all courses', err);
        this.loadingAll.set(false);
      }
    });
  }

  private loadCategories(): void {
    this.loadingCategories.set(true);
    this.categoryService.getCategories(this.catPage()).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.categories.set(res.data.categories || []);
        }
        this.loadingCategories.set(false);
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        this.loadingCategories.set(false);
      }
    });
  }

  getSessions(course: Course): number {
    if (!course.modules) return 0;
    return course.modules.reduce((total, module) => {
      return total + (module.sessions?.length || 0);
    }, 0);
  }

  getResourceCount(course: Course): number {
    return (course.materials?.length || 0) + (course.resource_notes?.length || 0);
  }

  getIntroVideoUrl(course: Course): string {
    return course.intro?.video?.url || '';
  }

  getYoutubeEmbedUrl(url: string): SafeResourceUrl {
    try {
      const videoId = this.extractYoutubeId(url);
      if (videoId) {
        const embedUrl = `https://www.youtube.com/embed/${videoId}`;
        return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
      }
      return this.sanitizer.bypassSecurityTrustResourceUrl('');
    } catch {
      return this.sanitizer.bypassSecurityTrustResourceUrl('');
    }
  }

  private extractYoutubeId(url: string): string | null {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }

  getCourseByCategory(categoryId: string | number): void {
    this.selectedCategory.set(categoryId);
    if (categoryId === 0 || categoryId === '0' || categoryId === 'all') {
      this.loadAllCourses(this.allCoursesPage());
      return;
    }
    this.loadAllCourses(this.allCoursesPage(),{ category_id: categoryId }); 
  }

  searchCourse(searchTerm: string): void {
    // this.searchTerm.set(searchTerm);
    const trimmed = searchTerm?.trim();
    if (!trimmed) {
      this.loadAllCourses(this.allCoursesPage());
      return;
    }

    this.loadAllCourses(this.allCoursesPage(),{ search: trimmed });
  }

  loadMoreEnrolled(): void {
    const nextPage = this.enrolledPage() + 1;
    const totalPages = Math.ceil(this.totalEnrolled() / this.enrolledLimit());
    
    if (nextPage <= totalPages) {
      this.loadEnrolledCourses(nextPage);
    }
  }

  loadMoreAllCourses(): void {
    const nextPage = this.allCoursesPage() + 1;
    const totalPages = Math.ceil(this.totalAllCourses() / this.allCoursesLimit());
    
    if (nextPage <= totalPages) {
      this.loadAllCourses(nextPage);
    }
  }

  hasMoreEnrolled(): boolean {
    return this.enrolledCourses().length < this.totalEnrolled();
  }

  hasMoreAllCourses(): boolean {
    return this.allCourses().length < this.totalAllCourses();
  }

  trackByCourseId(index: number, course: Course): string {
    return course.id;
  }

  getCoursePrice(index: number): string {
    return index % 3 ? '20' : '35';
  }

  getCourseType(index: number): string {
    return index % 3 ? 'Premium' : 'Free';
  }
}
