import { CommonModule } from '@angular/common';
import { Component,HostListener, signal   } from '@angular/core';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { GetInTouchComponent } from "../../components/get-in-touch/get-in-touch.component";
import { FaqComponent } from "../../components/faq/faq.component";
import { RouterLink } from '@angular/router';
import { FooterComponent } from "../../components/footer/footer.component";

@Component({
  selector: 'app-faqs',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    GetInTouchComponent,
    FaqComponent,
    RouterLink,
    FooterComponent
],
  templateUrl: './faqs.component.html',
  styleUrl: './faqs.component.scss'
})
export class FaqsComponent {
  readonly activeSections = signal<Set<string>>(new Set<string>()); 

  @HostListener('window:scroll', [])

  onScroll(): void {
    const sections = document.querySelectorAll('div[id]');

    const newActiveSections = new Set<string>();
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
        newActiveSections.add(section.id);
      }
    });

    this.activeSections.set(newActiveSections); 
  }

  scrollToSection(sectionId: string): void {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

}
