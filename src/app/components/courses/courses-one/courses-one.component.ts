import { CommonModule } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-courses-one',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './courses-one.component.html',
  styleUrl: './courses-one.component.scss'
})
export class CoursesOneComponent {
  readonly data = input.required<any[]>();
  readonly ctaLabel = signal('Explore');


  getSessions(data: any) {
    const totalSessions = (data.modules || []).reduce(
      (total: any, module: any) => total + (module.sessions?.length || 0),
      0
    );
    return totalSessions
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
}
