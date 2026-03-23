import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-get-in-touch',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './get-in-touch.component.html',
  styleUrl: './get-in-touch.component.scss'
})
export class GetInTouchComponent {
  readonly heading = signal('Have Question ? Get in touch!');
  readonly description = signal('Discover a world of knowledge and opportunities with our online education platform pursue a new career.');
  readonly cta = signal('Contact us');
}
