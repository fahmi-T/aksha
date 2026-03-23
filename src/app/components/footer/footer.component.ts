import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { footerSocial as footerSocialSource, footerLink1 as footerLink1Source, footerLink2 as footerLink2Source } from '../../data/data';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  readonly footerSocial = signal(footerSocialSource);
  readonly footerLink1 = signal(footerLink1Source);
  readonly footerLink2 = signal(footerLink2Source);
  readonly year = signal(new Date().getFullYear());
 
}
