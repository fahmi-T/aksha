import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { RouterLink } from '@angular/router';
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { CoursesTwoComponent } from "../../../components/courses/courses-two/courses-two.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { CourseService } from '../../../services/course.service';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    NewsletterComponent,
    CoursesTwoComponent,
    FooterComponent
],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss'
})
export class ListComponent implements OnInit {
  private courseService = inject(CourseService);
  readonly coursesData = signal<any[]>([]);

  ngOnInit(): void {
    this.courseService.getCourses(1).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.coursesData.set(res.data?.courses || []);
        }
      },
      error: (err) => console.error('Failed to load courses', err),
    });
  }
}
