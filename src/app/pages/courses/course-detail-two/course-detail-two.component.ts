import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CoursesOneComponent } from "../../../components/courses/courses-one/courses-one.component";
import { VideoModalComponent } from "../../../components/video-modal/video-modal.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { CourseService } from '../../../services/course.service';

@Component({
  selector: 'app-course-detail-two',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    CoursesOneComponent,
    VideoModalComponent,
    FooterComponent
],
  templateUrl: './course-detail-two.component.html',
  styleUrl: './course-detail-two.component.scss'
})
export class CourseDetailTwoComponent implements OnInit {
  private courseService = inject(CourseService);

  readonly coursesData = signal<any[]>([]);
  readonly recentCourses = computed(() => this.coursesData().slice(0, 3));
  readonly course = signal<any | undefined>(undefined);
  readonly intro = signal<any | undefined>(undefined);
  readonly modules = signal<any[]>([]);
  readonly overview = computed(() => this.course()?.description || this.course()?.overview || 'No description available.');

  constructor(private router: ActivatedRoute) {}

  ngOnInit(): void {
    const id = this.router.snapshot.params['id'];
    this.loadRecentCourses();
    if (id) {
      this.loadCourse(id);
    }
  }

  getTitle(): string {
    return this.course()?.name || this.course()?.title || 'Course';
  }

  getImage(): string {
    return this.course()?.img || this.course()?.image || 'assets/images/course/1.jpg';
  }

  getTutorName(): string {
    return this.course()?.tutor_name || this.course()?.instructor_name || 'Tutor';
  }

  getLessonCount(): number {
    return this.modules().reduce((total: number, module: any) => total + (module.sessions?.length || 0), 0);
  }

  private loadCourse(id: string | number): void {
    this.courseService.getCourseByID(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.course.set(res.data?.course || res.data);
          this.intro.set(res.data?.intro);
          this.modules.set(res.data?.modules || []);
        }
      },
      error: (err) => console.error('Failed to load course detail', err),
    });
  }

  private loadRecentCourses(): void {
    this.courseService.getCourses(1).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.coursesData.set(res.data?.courses || []);
        }
      },
      error: (err) => console.error('Failed to load recent courses', err),
    });
  }
}
