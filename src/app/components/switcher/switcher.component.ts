import { CommonModule } from '@angular/common';
import { Component, Inject, signal, DOCUMENT, effect } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-switcher',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './switcher.component.html',
  styleUrl: './switcher.component.scss'
})
export class SwitcherComponent {
  readonly isDark = signal(false);
  readonly direction = signal<'ltr' | 'rtl'>('ltr');

  constructor(@Inject(DOCUMENT) private document: Document) {
    const theme = localStorage.getItem('theme');
    const htmlTag = this.document.documentElement;
    if (theme === 'dark') {
      htmlTag.className = 'dark'
      this.isDark.set(true);
    } else {
      htmlTag.className = 'light'
      this.isDark.set(false)
    }
  }
  changeMode() {
    const htmlTag = this.document.documentElement;
    if (htmlTag.className.includes("dark")) {
      htmlTag.className = 'light'
      this.isDark.set(false);
      localStorage.setItem('theme', 'light')
    } else {
      htmlTag.className = 'dark'
      this.isDark.set(true);
      localStorage.setItem('theme', 'dark')
    }
  }
  toggleMode(e:any) {
    e.preventDefault();
    this.direction.update((value) => {
      const next = value === 'ltr' ? 'rtl' : 'ltr';
      this.document.documentElement.dir = next;
      return next;
    });
  }
}
