import { Component, inject } from '@angular/core';
import { PopupService } from './popup.service'; // Adjust path as needed

@Component({
  selector: 'app-popup',
  imports: [
    // CommonModule
  ],
  templateUrl: './popup.component.html',
  styleUrl: './popup.component.scss',
})
export class PopupComponent {

  public popupService = inject(PopupService);

}
