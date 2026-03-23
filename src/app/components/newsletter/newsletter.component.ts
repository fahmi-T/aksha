import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [],
  templateUrl: './newsletter.component.html',
  styleUrl: './newsletter.component.scss'
})
export class NewsletterComponent {
  readonly headline = signal('Subscribe to Newsletter!');
  readonly description = signal('Subscribe to get latest updates and information.');
}
