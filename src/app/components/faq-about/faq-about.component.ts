import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-faq-about',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule
  ],
  templateUrl: './faq-about.component.html',
  styleUrl: './faq-about.component.scss'
})
export class FaqAboutComponent {
  readonly open = signal(false)

  toggle(e:any){
    e.preventDefault()
    this.open.update((value) => !value)
  }
}
