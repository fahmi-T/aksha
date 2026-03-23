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
}
