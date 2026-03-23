import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-tagline',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './tagline.component.html',
  styleUrl: './tagline.component.scss'
})
export class TaglineComponent {
  readonly message = signal('Inform the best course offers with discounts up to 60%');
  readonly cta = signal('get it now');
}
