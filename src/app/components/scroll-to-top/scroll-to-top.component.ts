import { CommonModule } from '@angular/common';
import { Component, HostListener, Inject, signal, DOCUMENT } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as feather from 'feather-icons'

@Component({
  selector: 'app-scroll-to-top',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule
  ],
  templateUrl: './scroll-to-top.component.html',
  styleUrl: './scroll-to-top.component.scss'
})
export class ScrollToTopComponent {
  readonly scrolled = signal(false);

  ngAfterViewInit(): void {
    feather.replace();
  }

  @HostListener("window:scroll", [])

  onWindowScroll() {
    this.scrolled.set(window.scrollY > 0);
}
  constructor(@Inject(DOCUMENT) private document: Document) {}

  topFunction(e:any) {
    e.preventDefault();
    this.document.body.scrollTop = 0;
    this.document.documentElement.scrollTop = 0;
}

}
