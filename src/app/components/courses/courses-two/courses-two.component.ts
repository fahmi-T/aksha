import { CommonModule } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-courses-two',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './courses-two.component.html',
  styleUrl: './courses-two.component.scss'
})
export class CoursesTwoComponent {
  readonly data = input.required<any[]>();
  readonly ctaLabel = signal('Explore');

  getSessions(item: any): number {
    return (item.modules || []).reduce(
      (total: number, module: any) => total + (module.sessions?.length || 0),
      0
    ) || item.lessons || 0;
  }

  getImage(item: any): string {
    return item.img || item.image || 'assets/images/course/1.jpg';
  }

  getTitle(item: any): string {
    return item.name || item.title || 'Course';
  }

  getDescription(item: any): string {
    return item.description || item.desc || '<p>No Description</p>';
  }

  getTutorName(item: any): string {
    return item.tutor_name || item.instructor_name || item.name || 'Tutor';
  }
}
