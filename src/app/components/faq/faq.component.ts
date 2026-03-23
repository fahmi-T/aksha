import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { faqData } from '../../data/data';

interface FaqData{
  id: number;
  title: string;
  desc: string;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [
    CommonModule,
  ],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss'
})
export class FaqComponent {
  readonly faqData = signal<FaqData[]>(faqData);
  readonly activeIndex = signal(1);
  
  setActive(id: number) {
    this.activeIndex.set(id);
  }
  
}
