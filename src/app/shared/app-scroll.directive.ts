// scroll-to.directive.ts
import { Directive, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appScrollTo]'
})
export class ScrollToDirective {
  @Input() appScrollTo!: string;

  @HostListener('click')
  onClick() {
    const element = document.getElementById(this.appScrollTo);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }
}