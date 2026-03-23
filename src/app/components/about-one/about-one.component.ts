import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about-one',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule
  ],
  templateUrl: './about-one.component.html',
  styleUrl: './about-one.component.scss'
})
export class AboutOneComponent {
  readonly open = signal(false)

  toggle(e:any){
    e.preventDefault()
    this.open.update((value) => !value)
  }
}
