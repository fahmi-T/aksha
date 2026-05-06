import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { CoursesOneComponent } from "../../../components/courses/courses-one/courses-one.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { CourseService } from '../../../services/course.service';

@Component({
  selector: 'app-grid',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    CoursesOneComponent,
    NewsletterComponent,
    FooterComponent
],
  templateUrl: './grid.component.html',
  styleUrl: './grid.component.scss'
})
export class GridComponent implements OnInit {
  private courseService = inject(CourseService);
  readonly coursesData = signal<any[]>([]);

  ngOnInit(): void {
    this.courseService.getCourses(1).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.coursesData.set((res.data?.courses || []).slice(0, 9));
        }
      },
      error: (err) => console.error('Failed to load courses', err),
    });
  }
}
