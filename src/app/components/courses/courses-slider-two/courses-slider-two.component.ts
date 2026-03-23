import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-courses-slider-two',
  standalone: true,
  imports: [],
  templateUrl: './courses-slider-two.component.html',
  styleUrl: './courses-slider-two.component.scss'
})
export class CoursesSliderTwoComponent {
  readonly message = signal('courses-slider-two works!');
}
