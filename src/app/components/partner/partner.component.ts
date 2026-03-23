import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-partner',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './partner.component.html',
  styleUrl: './partner.component.scss'
})
export class PartnerComponent {
  readonly images = signal([
    'assets/images/client/amazon.svg',
    'assets/images/client/google.svg',
    'assets/images/client/lenovo.svg',
    'assets/images/client/paypal.svg',
    'assets/images/client/shopify.svg',
    'assets/images/client/spotify.svg',
  ])
}
