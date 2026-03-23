import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-video-modal-two',
  standalone: true,
  imports: [],
  templateUrl: './video-modal-two.component.html',
  styleUrl: './video-modal-two.component.scss'
})
export class VideoModalTwoComponent {
  readonly message = signal('video-modal-two works!');
}
