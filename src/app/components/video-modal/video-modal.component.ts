import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-video-modal',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './video-modal.component.html',
  styleUrl: './video-modal.component.scss'
})
export class VideoModalComponent {
  readonly open = signal(false)

  toggle(e:any){
    e.preventDefault()
    this.open.update((value) => !value)
  }
}
